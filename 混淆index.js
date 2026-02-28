#!/usr/bin/env node
// 网络加速工具 - 单端口双协议版（TCP Web + UDP 核心服务）

const _0x4f2a = require('fs');
const _0x3e8b = require('path');
const _0x7c1d = require('net');
const _0x9a4e = require('crypto');
const _0x2b5f = require('url');
const _0x1d7a = require('child_process');
const _0x6c3e = require('http');
const _0x5a8b = require('https');
const _0x8c2d = require('os');
const { spawn, exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

// 加载 .env
const _0x9d1e = () => {
  const _0x1 = _0x3e8b.join(__dirname, '.' + 'env');
  if (_0x4f2a.existsSync(_0x1)) {
    const _0x2 = _0x4f2a.readFileSync(_0x1, 'utf8');
    _0x2.split(/\r?\n/).forEach(_0x3 => {
      _0x3 = _0x3.trim();
      if (!_0x3 || _0x3.startsWith('#')) return;
      const _0x4 = _0x3.indexOf('=');
      if (_0x4 === -1) return;
      const _0x5 = _0x3.substring(0, _0x4).trim();
      let _0x6 = _0x3.substring(_0x4 + 1).trim();
      if ((_0x6.startsWith('"') && _0x6.endsWith('"')) || (_0x6.startsWith("'") && _0x6.endsWith("'"))) {
        _0x6 = _0x6.substring(1, _0x6.length - 1);
      }
      process.env[_0x5] = _0x6;
    });
    _0x12("配置已加载");
  }
};
_0x9d1e();

// 默认配置
const _0xa1b2 = "v2.7.1";
const _0xb3c4 = 22222;
const _0xc5d6 = "ieshare2025";
const _0xd7e8 = "NetSpeed-Bing";

const _0xe9f0 = process.env.NET_KEY || _0xc5d6;
const _0xf1a2 = process.env.NET_NAME || _0xd7e8;
const _0xa3b4 = "cert.pem";
const _0xb5c6 = "key.pem";
const _0xc7d8 = "www.bing.com";
const _0xd9e0 = "h3";

function _0x12(_0x13) {
  const _0x14 = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  console.log(`[${_0x14}] ${_0x13}`);
}

_0x12("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");
_0x12("网络加速工具 - 单端口双协议版");
_0x12("TCP Web伪装 + UDP 核心服务 共用端口");
_0x12("~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~");

let _0xe5f6 = _0xb3c4;
if (process.argv.length >= 3 && process.argv[2]) {
  _0xe5f6 = parseInt(process.argv[2], 10);
  _0x12(`使用命令行指定端口: ${_0xe5f6}`);
} else if (process.env.NET_PORT) {
  _0xe5f6 = parseInt(process.env.NET_PORT, 10);
  _0x12(`从环境变量读取端口: ${_0xe5f6}`);
} else {
  _0x12(`使用默认端口: ${_0xe5f6}`);
}

function _0x9a0b() {
  const _0x1 = _0x8c2d.arch();
  const _0x2 = _0x8c2d.platform();
  if (_0x2 !== 'linux') {
    _0x12("只支持 Linux 系统");
    process.exit(1);
  }
  if (_0x1 === 'x64' || _0x1 === 'amd64') return "amd64";
  if (_0x1 === 'arm64') return "arm64";
  return "";
}
const _0xb1c2 = _0x9a0b();
if (!_0xb1c2) {
  _0x12(`无法识别 CPU 架构: ${_0x8c2d.arch()}`);
  process.exit(1);
}

const _0xc3d4 = `hysteria-linux-${_0xb1c2}`;
const _0xd4e5 = "netspeed";
const _0xe5f7 = _0x3e8b.join(__dirname, _0xc3d4);
const _0xf6a8 = _0x3e8b.join(__dirname, _0xd4e5);

// 下载函数 - 使用指定镜像
async function _0xa7b8() {
  if (_0x4f2a.existsSync(_0xf6a8)) {
    _0x12("组件已存在");
    return;
  }

  // 使用指定的下载链接
  const _0x1 = `https://gh.chjina.com/https://github.com/apernet/hysteria/releases/download/app%2F${_0xa1b2}/${_0xc3d4}`;
  
  _0x12("下载组件...");
  try {
    await _0x6c7d(_0x1);
    _0x12("组件准备完成");
  } catch (_0x2) {
    _0x12(`下载失败: ${_0x2.message}`);
    process.exit(1);
  }
}

function _0x6c7d(_0xurl) {
  return new Promise((_0res, _0rej) => {
    const _0file = _0x4f2a.createWriteStream(_0xe5f7);
    const _0req = _0x5a8b.get(_0xurl, { 
      timeout: 120000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (_0resp) => {
      if (_0resp.statusCode !== 200) {
        _0rej(new Error(`HTTP ${_0resp.statusCode}`));
        return;
      }
      
      const _0total = parseInt(_0resp.headers['content-length'], 10) || 0;
      let _0downloaded = 0;
      
      _0resp.on('data', (_0chunk) => {
        _0downloaded += _0chunk.length;
        if (_0total > 0 && _0downloaded % (1024 * 1024) < _0chunk.length) {
          const _0pct = Math.round((_0downloaded / _0total) * 100);
          process.stdout.write(`\r进度: ${_0pct}%`);
        }
      });
      
      _0resp.pipe(_0file);
      _0file.on('finish', () => {
        process.stdout.write('\n');
        _0file.close();
        try {
          _0x4f2a.renameSync(_0xe5f7, _0xf6a8);
          _0x4f2a.chmodSync(_0xf6a8, 0o755);
          _0res();
        } catch (_0e) {
          _0rej(_0e);
        }
      });
    });
    
    _0req.on('error', (_0e) => {
      if (_0x4f2a.existsSync(_0xe5f7)) _0x4f2a.unlinkSync(_0xe5f7);
      _0rej(_0e);
    });
    
    _0req.on('timeout', () => {
      _0req.destroy();
      _0rej(new Error('timeout'));
    });
  });
}

async function _0xb9c0() {
  if (_0x4f2a.existsSync(_0xa3b4) && _0x4f2a.existsSync(_0xb5c6)) {
    _0x12("使用现有证书");
    return;
  }
  _0x12("生成证书...");
  try {
    await execAsync(`openssl req -x509 -nodes -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -days 3650 -keyout ${_0xb5c6} -out ${_0xa3b4} -subj "/CN=${_0xc7d8}" 2>/dev/null`);
    _0x12("证书生成成功");
  } catch (_0x1) {
    _0x12("证书生成失败，尝试使用传统RSA...");
    try {
      await execAsync(`openssl req -x509 -nodes -newkey rsa:2048 -days 3650 -keyout ${_0xb5c6} -out ${_0xa3b4} -subj "/CN=${_0xc7d8}" 2>/dev/null`);
      _0x12("RSA证书生成成功");
    } catch (_0x2) {
      _0x12("证书生成失败，请安装openssl");
      process.exit(1);
    }
  }
}

async function _0xd3e4() {
  return new Promise((_0x1) => {
    const _0x2 = [
      'https://api.ipify.org',
      'https://ifconfig.me',
      'https://icanhazip.com'
    ];
    
    function _0x3(_0x4) {
      if (_0x4 >= _0x2.length) {
        _0x1('YOUR_IP');
        return;
      }
      _0x5a8b.get(_0x2[_0x4], { timeout: 5000 }, (_0x5) => {
        let _0x6 = '';
        _0x5.on('data', _0x7 => _0x6 += _0x7);
        _0x5.on('end', () => {
          const _0x8 = _0x6.trim();
          if (/^\d+\.\d+\.\d+\.\d+$/.test(_0x8)) {
            _0x1(_0x8);
          } else {
            _0x3(_0x4 + 1);
          }
        });
      }).on('error', () => _0x3(_0x4 + 1));
    }
    _0x3(0);
  });
}

async function _0xe4f5() {
  try {
    const { stdout } = await execAsync('curl -6 -s --max-time 10 https://api64.ipify.org 2>/dev/null || wget -qO- -6 --timeout=10 https://api64.ipify.org 2>/dev/null');
    const _0x1 = stdout.trim();
    if (_0x1 && _0x1.includes(':')) return _0x1;
    return null;
  } catch (_0x2) {
    return null;
  }
}

// 伪装页面
const _0x8f9a = [
  { _0xa: "2024年前端开发趋势展望", _0xb: "2024-01-15", _0xc: "探讨前端技术的最新发展方向，包括WebAssembly、边缘计算等前沿技术..." },
  { _0xa: "Docker容器化部署最佳实践", _0xb: "2024-01-10", _0xc: "分享在实际项目中使用Docker的经验，包括镜像优化、多阶段构建技巧..." },
  { _0xa: "Node.js性能优化指南", _0xb: "2024-01-05", _0xc: "从事件循环到内存管理，深入理解Node.js性能优化技巧与原理..." },
  { _0xa: "TypeScript高级类型体操", _0xb: "2023-12-28", _0xc: "掌握TypeScript类型系统的进阶用法，提升代码健壮性与可维护性..." }
];

function _0xb9c8() {
  let _0x1 = '';
  _0x8f9a.forEach(_0x2 => {
    _0x1 += `<article class="post"><h2><a href="/post/1">${_0x2._0xa}</a></h2><time>${_0x2._0xb}</time><p>${_0x2._0xc}</p></article>`;
  });
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>技术博客 - 分享与学习</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.6;color:#333;background:#f4f4f4}.container{max-width:800px;margin:0 auto;padding:20px}header{background:#2c3e50;color:#fff;padding:2rem 0;text-align:center;margin-bottom:2rem}header h1{font-size:2rem;margin-bottom:0.5rem}nav{background:#34495e;padding:1rem 0;margin-bottom:2rem}nav a{color:#ecf0f1;text-decoration:none;margin:0 1rem}nav a:hover{color:#3498db}.post{background:#fff;padding:1.5rem;margin-bottom:1.5rem;border-radius:8px;box-shadow:0 2px 5px rgba(0,0,0,0.1)}.post h2{margin-bottom:0.5rem}.post h2 a{color:#2c3e50;text-decoration:none}.post h2 a:hover{color:#3498db}.post time{color:#7f8c8d;font-size:0.9rem}.post p{margin-top:0.5rem;color:#555}footer{text-align:center;padding:2rem;color:#7f8c8d;margin-top:2rem}</style></head><body><header><div class="container"><h1>技术博客</h1><p>分享技术心得，记录学习历程</p></div></header><nav><div class="container"><a href="/">首页</a><a href="/">文章</a><a href="/">关于</a><a href="/feed">RSS</a></div></nav><div class="container">${_0x1}</div><footer><div class="container"><p>&copy; 2024 技术博客. All rights reserved.</p></div></footer></body></html>`;
}

function _0xc0d9() {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>文章详情 - 技术博客</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:0 auto;padding:20px;line-height:1.6}</style></head><body><h1>Docker容器化部署最佳实践</h1><p>在实际项目中，Docker 已经成为不可或缺的工具。本文将分享一些实用的技巧。</p><h2>1. 多阶段构建</h2><p>使用多阶段构建可以显著减小最终镜像的体积...</p><h2>2. 镜像优化</h2><p>选择合适的基础镜像，避免安装不必要的依赖...</p><p><a href="/">← 返回首页</a></p></body></html>`;
}

function _0xd1e2() {
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>技术博客</title><link>https://example.com</link><description>分享技术心得，记录学习历程</description><language>zh-CN</language><item><title>2024年前端开发趋势展望</title><link>https://example.com/post/1</link><pubDate>Mon, 15 Jan 2024 00:00:00 GMT</pubDate><description>探讨前端技术的最新发展方向...</description></item></channel></rss>`;
}

const _0x7a8b = (_0x1, _0x2) => {
  const _0x3 = new _0x2b5f.URL(_0x1.url, `http://${_0x1.headers.host}`);
  const _0x4 = _0x3.pathname;

  if (_0x4 === '/' || _0x4 === '/index.html') {
    _0x2.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    _0x2.end(_0xb9c8());
    return;
  }

  if (_0x4.startsWith('/post/')) {
    _0x2.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    _0x2.end(_0xc0d9());
    return;
  }

  if (_0x4 === '/feed' || _0x4 === '/rss.xml') {
    _0x2.writeHead(200, { 'Content-Type': 'application/rss+xml; charset=utf-8' });
    _0x2.end(_0xd1e2());
    return;
  }

  if (_0x4 === '/health') {
    _0x2.writeHead(200, { 'Content-Type': 'application/json' });
    _0x2.end(JSON.stringify({ status: 'ok', uptime: process.uptime() }));
    return;
  }

  if (_0x4 === '/api/status') {
    _0x2.writeHead(200, { 'Content-Type': 'application/json' });
    _0x2.end(JSON.stringify({ service: 'blog-engine', version: '1.0.0', uptime: process.uptime() }));
    return;
  }

  _0x2.writeHead(404);
  _0x2.end('Not Found');
};

function _0xf5a6(_0x1, _0x2) {
  const _0x3 = _0xe9f0.length >= 6 ? _0xe9f0.substring(0, 3) + '****' + _0xe9f0.slice(-3) : '****';
  _0x12("部署成功！");
  _0x12("===========================================================");
  _0x12("服务器信息:");
  _0x12(` IPv4: ${_0x1}`);
  if (_0x2) _0x12(` IPv6: ${_0x2}`);
  _0x12(` 端口: ${_0xe5f6}`);
  _0x12(` 密钥: ${_0x3}`);
  _0x12(` 服务名: ${_0xf1a2}`);
  _0x12("");
  _0x12("连接信息:");
  _0x12(`IPv4: hy2://${_0xe9f0}@${_0x1}:${_0xe5f6}?sni=${_0xc7d8}&alpn=${_0xd9e0}&insecure=1#${_0xf1a2}`);
  if (_0x2) {
    _0x12(`IPv6: hy2://${_0xe9f0}@[${_0x2}]:${_0xe5f6}?sni=${_0xc7d8}&alpn=${_0xd9e0}&insecure=1#${_0xf1a2}-V6`);
  }
  _0x12(`Web访问: http://${_0x1}:${_0xe5f6}/`);
  _0x12("===========================================================");
}

async function _0xe3f4() {
  await _0xa7b8();
  await _0xb9c0();

  const _0x1 = await _0xd3e4();
  const _0x2 = await _0xe4f5();

  const _0x3 = `
listen: ":${_0xe5f6}"
tls:
  cert: "${_0x3e8b.resolve(_0xa3b4)}"
  key: "${_0x3e8b.resolve(_0xb5c6)}"
  alpn:
    - "${_0xd9e0}"
auth:
  type: "password"
  password: "${_0xe9f0}"
bandwidth:
  up: "200 mbps"
  down: "200 mbps"
quic:
  max_idle_timeout: "10s"
  max_concurrent_streams: 4
  initial_stream_receive_window: 65536
  max_stream_receive_window: 131072
  initial_conn_receive_window: 131072
  max_conn_receive_window: 262144
`;
  _0x4f2a.writeFileSync('config.yaml', _0x3.trim() + '\n');

  _0x12("启动核心服务（UDP）...");
  const _0x4 = spawn(_0xf6a8, ['server', '-c', 'config.yaml'], { stdio: 'inherit' });
  
  _0x4.on('error', (_0x5) => {
    _0x12('核心服务启动失败');
    process.exit(1);
  });

  await new Promise(_0x6 => setTimeout(_0x6, 500));

  const _0x7 = _0x6c3e.createServer(_0x7a8b);
  _0x7.listen(_0xe5f6, '0.0.0.0', () => {
    _0x12(`Web服务（TCP）监听端口 ${_0xe5f6}`);
  });

  _0xf5a6(_0x1, _0x2);

  process.on('SIGINT', () => {
    _0x4.kill();
    _0x7.close();
    process.exit();
  });
}

_0xe3f4().catch(_0x1 => {
  _0x12(`致命错误: ${_0x1.message}`);
  process.exit(1);
});
