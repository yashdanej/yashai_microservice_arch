import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import axios from "axios";

const embeddings = new OpenAIEmbeddings({ model: "text-embedding-3-small" });

export async function getVectorStore(collectionName = "agent_knowledge") {
  return await QdrantVectorStore.fromExistingCollection(embeddings, {
    url: process.env.QDRANT_URL || "http://localhost:6333",
    collectionName: collectionName,
  });
}

export async function processAndStoreFile(fileUrl, collectionName = "agent_knowledge") {
  // Fetch text content from the uploaded Cloudinary secure URL
  const response = await axios.get(fileUrl, { responseType: "text" });
  const textContent = response.data;

  // Split text into smaller chunks
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const docs = await splitter.createDocuments([textContent]);

  // Store in Qdrant
  await QdrantVectorStore.fromDocuments(docs, embeddings, {
    url: process.env.QDRANT_URL || "http://localhost:6333",
    collectionName: collectionName,
  });

  return { chunksIndexed: docs.length };
}