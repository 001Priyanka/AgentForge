
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import simpleGit from 'simple-git';
import { Octokit } from '@octokit/rest';
import { GoogleGenAI, Type } from "@google/genai";
import fs from 'fs-extra';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});
const port = process.env.PORT || 3000;

app.use(express.json());

// Path Configuration
// Fix: Using path.resolve() instead of process.cwd() to avoid potential typing issues with the global process object
const WORKSPACE_ROOT = path.join(path.resolve(), 'workspaces');
const MAIN_REPO_PATH = path.join(WORKSPACE_ROOT, 'main');

// Ensure root directory exists
fs.ensureDirSync(WORKSPACE_ROOT);

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
});

/**
 * Helper to stream logs to the frontend via Socket.IO
 */
const logToClient = (message: string, level: 'info' | 'success' | 'error' | 'warning' = 'info', agent?: string) => {
  io.emit('log', {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toLocaleTimeString(),
    message,
    level,
    agent
  });
};

/**
 * Runs the Gemini agent to generate code modifications
 */
const runGeminiAgent = async (task: string, filesContext: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `You are an expert software engineer.
    Task: ${task}
    
    Repository Context (File Tree & Content):
    ${filesContext}
    
    Instructions:
    1. Analyze the task and the provided context.
    2. Implement the requested changes.
    3. Return a JSON object with a 'message' summary and an array of 'files' with 'path' and 'content'.
    4. Provide the FULL content for each modified file.
    5. Return ONLY valid JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING, description: "A summary of the changes made." },
          files: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                path: { type: Type.STRING, description: "Relative file path from repo root." },
                content: { type: Type.STRING, description: "The full updated content of the file." }
              },
              required: ["path", "content"]
            }
          }
        },
        required: ["message", "files"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

/**
 * Scans the repository to provide context to the agent
 */
const getRepoContext = async (repoPath: string) => {
  const files: string[] = [];
  const walk = (dir: string) => {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat && stat.isDirectory()) {
        if (!file.startsWith('.') && file !== 'node_modules') walk(filePath);
      } else {
        const relative = path.relative(repoPath, filePath);
        // Only include text-based files for context
        if (/\.(ts|js|tsx|jsx|json|md|html|css|py|go|rs|java|c|cpp)$/.test(file)) {
          files.push(relative);
        }
      }
    });
  };
  walk(repoPath);

  // Read top 5 most relevant files (limit context size)
  const context = files.slice(0, 10).map(f => {
    const content = fs.readFileSync(path.join(repoPath, f), 'utf8');
    return `File: ${f}\nContent:\n${content}\n---\n`;
  }).join('\n');

  return `File Tree:\n${files.join('\n')}\n\nRelevant Contents:\n${context}`;
};

/**
 * POST /api/run
 * Orchestrates the cloning, worktree creation, and agent parallel execution
 */
app.post('/api/run', async (req, res) => {
  const { repoUrl, task, agents = ['Gemini'] } = req.body;

  try {
    logToClient(`Initializing forge for: ${repoUrl}`);
    
    // 1. Prepare Workspace
    if (fs.existsSync(WORKSPACE_ROOT)) {
      logToClient('Cleaning existing workspaces...', 'info');
      fs.emptyDirSync(WORKSPACE_ROOT);
    }
    
    // 2. Clone Main Repo
    logToClient('Cloning repository...', 'info');
    const mainGit = simpleGit();
    await mainGit.clone(repoUrl, MAIN_REPO_PATH);
    logToClient('Main repository cloned.', 'success');

    const repoContext = await getRepoContext(MAIN_REPO_PATH);
    const results: any = {};

    // 3. Process Agents in Parallel
    await Promise.all(agents.map(async (agentName: string) => {
      const agentKey = agentName.toLowerCase();
      const worktreePath = path.join(WORKSPACE_ROOT, `agent_${agentKey}`);
      const branchName = `agent-${agentKey}-${Date.now().toString().slice(-4)}`;

      logToClient(`Creating isolated worktree for ${agentName}...`, 'info', agentName);
      
      // Use git worktree add
      // command: git worktree add <path> -b <branch>
      await mainGit.cwd(MAIN_REPO_PATH).raw(['worktree', 'add', worktreePath, '-b', branchName]);
      
      const agentGit = simpleGit(worktreePath);
      logToClient(`Agent ${agentName} is analyzing context...`, 'info', agentName);

      try {
        // Run AI Logic
        const agentResponse = await runGeminiAgent(task, repoContext);
        
        logToClient(`${agentName} generated ${agentResponse.files.length} modifications.`, 'success', agentName);

        // Apply changes to worktree
        for (const file of agentResponse.files) {
          const fullPath = path.join(worktreePath, file.path);
          fs.ensureDirSync(path.dirname(fullPath));
          fs.writeFileSync(fullPath, file.content);
        }

        // Commit changes in worktree
        await agentGit.add('.');
        await agentGit.commit(`[AgentForge] ${agentResponse.message}`);
        
        // Generate Diff against main
        const diff = await agentGit.diff(['main..' + branchName]);

        results[agentName] = {
          agentName,
          message: agentResponse.message,
          filesChanged: agentResponse.files.length,
          diff: diff || 'No visible changes in diff.',
          branch: branchName,
          status: 'completed'
        };

        logToClient(`Agent ${agentName} finalized modifications.`, 'success', agentName);
      } catch (err: any) {
        logToClient(`${agentName} failed: ${err.message}`, 'error', agentName);
        results[agentName] = { agentName, status: 'error', message: err.message };
      }
    }));

    res.json({ success: true, results });
  } catch (error: any) {
    logToClient(`Global Error: ${error.message}`, 'error');
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/create-pr
 * Handles pushing and PR creation via Octokit
 */
app.post('/api/create-pr', async (req, res) => {
  const { agent, repoUrl, branch, title, body } = req.body;
  
  try {
    logToClient(`Creating PR for ${agent}...`, 'info', agent);
    
    // Extract owner/repo from URL
    const match = repoUrl.match(/github\.com\/([^/]+)\/([^/.]+)/);
    if (!match) throw new Error("Invalid GitHub URL");
    const [_, owner, repoName] = match;

    const worktreePath = path.join(WORKSPACE_ROOT, `agent_${agent.toLowerCase()}`);
    const agentGit = simpleGit(worktreePath);

    // Push branch
    logToClient(`Pushing branch ${branch} to origin...`, 'info', agent);
    await agentGit.push('origin', branch);

    // Create PR
    const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
    const pr = await octokit.rest.pulls.create({
      owner,
      repo: repoName,
      title: title || `[AgentForge] ${agent} Proposal`,
      body: body || `This PR was automatically generated by AgentForge using ${agent} agent.\n\nTask: ${title}`,
      head: branch,
      base: 'main'
    });

    logToClient(`PR created: ${pr.data.html_url}`, 'success', agent);
    res.json({ success: true, prUrl: pr.data.html_url });
  } catch (error: any) {
    logToClient(`PR Error: ${error.message}`, 'error', agent);
    res.status(500).json({ success: false, error: error.message });
  }
});

httpServer.listen(port, () => {
  console.log(`AgentForge Backend active on port ${port}`);
});
