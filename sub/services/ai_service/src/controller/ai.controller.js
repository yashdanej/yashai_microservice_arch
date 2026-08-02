import { processAndStoreFile } from "../services/vectorStore.service.js";
import { runAgentChat } from "../services/agent.service.js";
import Knowledge from "../models/knowledge.model.js";
import ChatThread from "../models/chat.model.js";
import { uploadBufferToCloudinary } from "../services/cloudinary.service.js";

export const uploadAndProcessKnowledge = async (req, res) => {
  try {
    const { userId, collectionName } = req.body;
    const file = req.file; // Caught by multer

    if (!file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    // 1. Upload file buffer to Cloudinary
    const cloudinaryResponse = await uploadBufferToCloudinary(file.buffer, file.originalname);
    
    // 2. Process file text & store vectors in Qdrant
    const targetCollection = collectionName || "agent_knowledge";
    const result = await processAndStoreFile(cloudinaryResponse.secure_url, targetCollection);

    // 3. Save reference metadata to MongoDB
    const newKnowledge = await Knowledge.create({
      userId,
      fileName: file.originalname,
      fileUrl: cloudinaryResponse.secure_url,
      collectionName: targetCollection,
      chunksCount: result.chunksIndexed,
    });

    res.status(200).json({
      success: true,
      message: "File uploaded, indexed to Qdrant, and saved to DB successfully",
      data: newKnowledge,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 2. Chat with Agent & Save/Update Conversation in DB
export const chatWithAgent = async (req, res) => {
  try {
    const { userId, threadId, message } = req.body;

    if (!userId || !threadId || !message) {
      return res.status(400).json({ success: false, error: "userId, threadId, and message are required" });
    }

    // Run the LangGraph agent to get the response
    const aiResponse = await runAgentChat(threadId, message);

    // Find or create the chat thread in MongoDB
    let chatThread = await ChatThread.findOne({ threadId });

    if (!chatThread) {
      chatThread = new ChatThread({
        threadId,
        userId,
        title: message.substring(0, 30) + "...", // Auto-set title from first message
        messages: [],
      });
    }

    // Push user message and AI response into the messages array
    chatThread.messages.push(
      { role: "user", content: message },
      { role: "assistant", content: aiResponse }
    );

    await chatThread.save();

    res.status(200).json({ 
      success: true, 
      response: aiResponse,
      threadId 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};