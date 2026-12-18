const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const page = fs.readFileSync(path.join(__dirname, 'index.html'));
const menu = [
  { id: 'cinnamon', name: 'Коричная капибара' },
  { id: 'vanilla', name: 'Ванильный круассан' },
  { id: 'chocolate', name: 'Шоколадный круассан' }
];

function json(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

async function select(req, res) {
  let body = '';
  req.setEncoding('utf8');
  try {
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 1024) {
        return json(res, 413, { error: 'Слишком большой запрос.' });
      }
    }
    const id = JSON.parse(body)?.id;
    const item = menu.find(entry => entry.id === id);
    if (!item) return json(res, 400, { error: 'Нет такой позиции в меню.' });

    const label = id === 'cinnamon' ? 'булку дня ' : '';
    json(res, 200, { message: `Вы выбрали ${label}„${item.name}“.` });
  } catch {
    json(res, 400, { error: 'Ожидается JSON с полем id.' });
  }
}

const server = http.createServer((req, res) => {
  const route = req.url.split('?')[0];
  switch (`${req.method} ${route}`) {
    case 'GET /':
    case 'GET /index.html':
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page);
    case 'GET /api/menu':
      return json(res, 200, menu);
    case 'POST /api/selection':
      return select(req, res);
    case 'POST /api/reset':
      return json(res, 200, { message: 'Выбор сброшен.' });
    case 'GET /api/status':
      return json(res, 200, { ok: true, time: new Date().toISOString() });
    default:
      return json(res, 404, { error: 'Маршрут не найден.' });
  }
});

server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log(`Капибулка запущена на 0.0.0.0:${server.address().port}`);
});
