import { ChatOpenAI } from "@langchain/openai";
import { MemorySaver, StateGraph, MessagesAnnotation } from "@langgraph/langgraph";
import { ToolNode } from "@langgraph/prebuilt";
import { tavily } from "@tavily/core"; // Example real-time tool
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getVectorStore } from "./vectorStore.service.js";

// Define a real-time web search tool
const searchTool = tool(
  async ({ query }) => {
    const tvly = ({ apiKey: process.env.TAVILY_API_KEY });
    const res = await tvly.search(query, { maxResults: 3 });
    return JSON.stringify(res.results);
  },
  {
    name: "web_search",
    description: "Search the web for real-time information and current events.",
    schema: z.object({ query: z.string().describe("The search query") }),
  }
);

// Define RAG search tool
const ragTool = tool(
  async ({ query }) => {
    const vectorStore = await getVectorStore();
    const retriever = vectorStore.asRetriever({ k: 3 });
    const results = await retriever.invoke(query);
    return results.map(r => r.pageContent).join("\n\n");
  },
  {
    name: "rag_search",
    description: "Search internal documents, PDFs, and PPTs uploaded to knowledge base.",
    schema: z.object({ query: z.string().describe("The query to search in vector db") }),
  }
);

const tools = [searchTool, ragTool];
const toolNode = new ToolNode(tools);

const model = new ChatOpenAI({ model: "gpt-4o-mini", temperature: 0 }).bindTools(tools);

// Graph nodes logic
async function callModel(state) {
  const messages = state.messages;
  const response = await model.invoke(messages);
  return { messages: [response] };
}

function shouldContinue(state) {
  const messages = state.messages;
  const lastMessage = messages[messages.length - 1];
  if (lastMessage.tool_calls?.length) {
    return "tools";
  }
  return "__end__";
}

// Build LangGraph workflow with Memory
const workflow = new StateGraph(MessagesAnnotation)
  .addNode("agent", callModel)
  .addNode("tools", toolNode)
  .addEdge("__start__", "agent")
  .addConditionalEdges("agent", shouldContinue, { tools: "tools", __end__: "__end__" })
  .addEdge("tools", "agent");

const memory = new MemorySaver();
const appGraph = workflow.compile({ checkpointer: memory });

export async function runAgentChat(threadId, message) {
  const config = { configurable: { thread_id: threadId } };
  const inputState = { messages: [{ role: "user", content: message }] };
  
  const output = await appGraph.invoke(inputState, config);
  const lastMessage = output.messages[output.messages.length - 1];
  
  return lastMessage.content;
}