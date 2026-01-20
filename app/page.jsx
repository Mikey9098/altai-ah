import fs from "fs";
import path from "path";
import ClientScripts from "./client-scripts";

function getLegacyMarkup() {
  const indexPath = path.join(process.cwd(), "index.html");
  const html = fs.readFileSync(indexPath, "utf8");
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);

  const style = styleMatch ? styleMatch[1] : "";
  let body = bodyMatch ? bodyMatch[1] : "";
  body = body.replace(/<script[\s\S]*?<\/script>/gi, "");

  return { style, body };
}

export default function Page() {
  const { style, body } = getLegacyMarkup();

  return (
    <>
      {style ? <style dangerouslySetInnerHTML={{ __html: style }} /> : null}
      <div dangerouslySetInnerHTML={{ __html: body }} />
      <ClientScripts />
    </>
  );
}
