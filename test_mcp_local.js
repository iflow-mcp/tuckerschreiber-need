#!/usr/bin/env node
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const require = createRequire(import.meta.url);
const { spawn } = require('child_process');

// 启动 MCP 服务器
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const serverPath = join(__dirname, 'cli', 'dist', 'index.js');

// 启动 MCP 服务器
const server = spawn('node', [serverPath, 'serve'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let serverOutput = '';
let serverError = '';

server.stdout.on('data', (data) => {
  serverOutput += data.toString();
  console.log('Server stdout:', data.toString());
});

server.stderr.on('data', (data) => {
  serverError += data.toString();
  console.error('Server stderr:', data.toString());
});

// 等待服务器启动
setTimeout(() => {
  console.log('Sending initialize request...');
  
  const initializeRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'test-client',
        version: '1.0.0'
      }
    }
  };
  
  server.stdin.write(JSON.stringify(initializeRequest) + '\n');
  
  // 等待响应
  setTimeout(() => {
    console.log('Sending initialized notification...');
    
    const initializedNotification = {
      jsonrpc: '2.0',
      method: 'notifications/initialized'
    };
    
    server.stdin.write(JSON.stringify(initializedNotification) + '\n');
    
    // 等待然后请求工具列表
    setTimeout(() => {
      console.log('Requesting tools list...');
      
      const toolsListRequest = {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list'
      };
      
      server.stdin.write(JSON.stringify(toolsListRequest) + '\n');
      
      // 等待响应然后退出
      setTimeout(() => {
        console.log('Cleaning up...');
        server.kill();
        process.exit(0);
      }, 5000);
    }, 2000);
  }, 2000);
}, 2000);

server.on('close', (code) => {
  console.log(`Server exited with code ${code}`);
  if (code !== 0) {
    process.exit(1);
  }
});

server.on('error', (err) => {
  console.error('Server error:', err);
  process.exit(1);
});