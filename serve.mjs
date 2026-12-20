// Local preview of the exported files only.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {resolve, extname, sep} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("./out/", import.meta.url));
const types = {".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".txt":"text/plain",".svg":"image/svg+xml",".jpg":"image/jpeg",".png":"image/png",".ico":"image/x-icon",".woff2":"font/woff2",".otf":"font/otf"};
const port = Number(process.env.PORT || 3010);
createServer(async (req,res)=>{
  try {
    const route = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const path = resolve(root,"."+route);
    if (!(path+sep).startsWith(root)) throw Error();
    const file = extname(path) ? path : resolve(path,"index.html");
    const content = await readFile(file);
    res.writeHead(200,{"Content-Type":types[extname(file)] || "application/octet-stream"});
    res.end(content);
  } catch {
    res.writeHead(404).end("Page unavailable. Build the demo with npm run build first.");
  }
}).listen(port,"127.0.0.1",()=>console.log("Demo ready at http://127.0.0.1:"+port));
