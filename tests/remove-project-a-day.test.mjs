import test from "node:test"
import assert from "node:assert"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return e.name === "node_modules" ? [] : walk(p)
    return [p]
  })

test("app/project-a-day does not exist", () => {
  assert.ok(!fs.existsSync(path.join(root, "app/project-a-day")))
})

test("no source references project-a-day", () => {
  const dirs = ["app", "components", "data", "models", "helpers", "hooks", "loaders"]
  for (const d of dirs) {
    const full = path.join(root, d)
    if (!fs.existsSync(full)) continue
    for (const f of walk(full)) {
      if (!/\.(m?[jt]sx?|mdx?|json)$/.test(f)) continue
      assert.ok(
        !/project-a-day|projectADay/i.test(fs.readFileSync(f, "utf8")),
        `${f} references project-a-day`
      )
    }
  }
})

test("initFbBe throws before JSON.parse", () => {
  const s = fs.readFileSync(path.join(root, "helpers/initFbBe.ts"), "utf8")
  const t = s.indexOf("FIREBASE_PRIVATE_KEY is not set")
  assert.ok(t > -1)
  assert.ok(t < s.indexOf("JSON.parse"))
})

test("next.config guards both env vars", () => {
  const s = fs.readFileSync(path.join(root, "next.config.ts"), "utf8")
  assert.ok(s.includes("FIREBASE_PRIVATE_KEY"))
  assert.ok(s.includes("FIREBASE_CLIENT_EMAIL"))
})
