import { readdirSync, readFileSync, writeFileSync } from "node:fs"

const packages = [
  "@fontsource-variable/geist",
  "lucide-react",
  "react",
  "react-dom",
  "scheduler",
  "motion",
  "framer-motion",
  "motion-dom",
  "motion-utils",
  "tslib",
]
const notices = packages.map((name) => {
  const path = "node_modules/" + name
  const file = readdirSync(path).find((entry) => /^LICENSE(?:\..*)?$/i.test(entry))
  if (!file) throw new Error("Missing license for " + name)
  return name + "\n" + readFileSync(path + "/" + file,"utf8").trim()
})
const file = "dist/index.html"
const html = readFileSync(file,"utf8")
const licenses = notices.join("\n\n").replaceAll("<","&lt;")
writeFileSync(file, html.replace("</body>", () => "<pre hidden id=\"third-party-licenses\">" + licenses + "</pre>\n</body>"))
