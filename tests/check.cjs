const pw = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const root = path.resolve(process.env.APP || ".");
const temp = path.resolve(".work"),
  dir = fs.mkdtempSync(path.join(temp, "run-"));
console.log("Prüfordner", dir);
const server = http.createServer((req, res) => {
  if (!["/index.html", "/sw.js", "/"].includes(req.url)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "content-type",
    req.url === "/sw.js" ? "text/javascript" : "text/html",
  );
  res.end(
    fs.readFileSync(path.join(root, req.url === "/" ? "index.html" : req.url)),
  );
});
const run = async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  for (const browser of ["chromium", "webkit"])
    for (const origin of ["file", "http"]) {
      const id = browser + "-" + origin;
      if (process.argv[2] && !id.includes(process.argv[2])) continue;
      const profile = path.join(dir, id);
      const url =
        origin === "http"
          ? `http://127.0.0.1:${server.address().port}/index.html`
          : pathToFileURL(path.join(root, "index.html")).href;
      const errors = [];
      let ctx, p, b;
      async function open(where = profile, offline = false) {
        ctx = await pw[browser].launchPersistentContext(where, {
          headless: true,
          locale: "de-DE",
          timezoneId: "Europe/Berlin",
          offline,
          acceptDownloads: true,
          viewport: { width: 1320, height: 940 },
          args:
            browser === "chromium"
              ? ["--enable-experimental-web-platform-features"]
              : [],
        });
        ctx.setDefaultTimeout(12000);
        ctx.on("weberror", (e) => errors.push(String(e.error())));
        p = ctx.pages()[0] || (await ctx.newPage());
        await goto(p);
      }
      const goto = async (w) => {
        await w.goto(url);
        await w.waitForSelector("#clock");
        await w.bringToFront();
      };
      const act = (k, w = p) =>
        w
          .locator('[data-act="' + k + '"]')
          .first()
          .click();
      const view = (v, w = p) => w.locator('nav [data-id="' + v + '"]').click();
      const submit = (w = p) => w.locator("dialog [type=submit]").click();
      const saved = (w = p) => w.locator("dialog").waitFor({ state: "hidden" });
      const fill = (k, v, w = p) => w.fill("#" + k, v);
      const wait = (k, w = p) => w.waitForSelector(k);
      const data = async (w = p) => w.evaluate(() => state);
      const backup = async (w = p) => {
        await act("data", w);
        const file = await download("backup", w);
        await act("close", w);
        return [JSON.parse(fs.readFileSync(file, "utf8")).data, file];
      };
      const download = async (k, w = p) => {
        const dl = w.waitForEvent("download");
        await (k ? act(k, w) : submit(w));
        const d = await dl;
        const file = path.join(
          dir,
          Math.random().toString(36).slice(2) + "-" + d.suggestedFilename(),
        );
        await d.saveAs(file);
        return file;
      };
      const input = async (obj) =>
        p.setInputFiles(
          "#file",
          typeof obj === "string"
            ? obj
            : {
                name: "probe.json",
                mimeType: "application/json",
                buffer: Buffer.from(JSON.stringify(obj)),
              },
        );
      const shot = async (n) =>
        p.screenshot({
          path: path.join(dir, id + "-" + n + ".png"),
          fullPage: true,
        });
      const fits = async (n) => {
        let diff = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert(diff <= 1, n + " Überlauf " + diff);
      };
      try {
        await open();
        console.log(
          id,
          ctx.browser()?.version(),
          await p.evaluate(() => [
            storeType,
            !!document.modelContext,
            !!navigator.modelContext,
          ]),
        );
        await act("help");
        if (await p.locator("[data-act=mcp]").count()) {
          await act("mcp");
          await p.getByText("Freigabe widerrufen").waitFor();
          const tool = await p.evaluate(async () => {
            const c = document.modelContext;
            if (!c?.getTools || !c.executeTool) return "nur Registrierung";
            const t = (await c.getTools()).find(
              (x) => x.name === "zeitbilanz_timerstatus",
            );
            if (!t) return "fehlt";
            const r = await c.executeTool(t, {});
            return [
              t.name,
              (typeof r === "string" ? JSON.parse(r) : r).content[0].text,
            ];
          });
          console.log("WebMCP", tool);
          if (browser === "chromium")
            assert.deepEqual(tool, ["zeitbilanz_timerstatus", "bereit"]);
          await act("mcp");
          await p.getByText("Timerstatus freigeben").waitFor();
          assert(
            await p.evaluate(
              async () =>
                !document.modelContext?.getTools ||
                !(await document.modelContext.getTools()).some(
                  (x) => x.name === "zeitbilanz_timerstatus",
                ),
            ),
          );
        }
        await act("close");
        await shot("leer");
        await act("switchBook");
        await wait("[data-act=reset]");
        await shot("tag");
        await view("report");
        await shot("bericht");
        await p.screenshot({
          path: path.join(dir, id + "-bericht-ausschnitt.png"),
        });
        for (const [w, h] of [
          [320, 660],
          [390, 844],
          [740, 340],
        ]) {
          await p.setViewportSize({ width: w, height: h });
          for (const v of ["journal", "projects", "tasks", "report"]) {
            await view(v);
            await fits(v + w);
            if (v === "journal" || w === 320) await shot(v + w);
            if (v === "journal") {
              await act("manual");
              await fits("Dialog");
              await act("close");
            }
          }
        }
        await p.emulateMedia({
          colorScheme: "dark",
          reducedMotion: "reduce",
          contrast: "more",
        });
        await p.setViewportSize({ width: 390, height: 844 });
        await view("journal");
        await shot("dunkel");
        await fits("dunkel");
        await p.emulateMedia({
          colorScheme: "light",
          contrast: "no-preference",
        });
        await p.setViewportSize({ width: 1320, height: 940 });
        await act("reset");
        await submit();
        await saved();
        await act("switchBook");
        await wait("#mode:empty + #warning + main #what");
        assert.equal((await data()).entries.length, 0);
        b = await ctx.newPage();
        await goto(b);
        await fill("what", "Tab B Entwurf", b);
        await p.bringToFront();
        await fill("what", "Tab A");
        await act("start");
        await wait("[data-act=pause]");
        await b.bringToFront();
        await wait("[data-act=pause]", b);
        await p.waitForTimeout(1100);
        await act("pause", b);
        await wait("[data-act=resume]", b);
        await p.bringToFront();
        await wait("[data-act=resume]");
        if (browser === "chromium") {
          await act("help");
          await act("mcp");
          await p.getByText("Freigabe widerrufen").waitFor();
          const response = await p.evaluate(async () => {
            const c = document.modelContext,
              tool = (await c.getTools()).find(
                (t) => t.name === "zeitbilanz_timerstatus",
              );
            const r = await c.executeTool(tool, {});
            return (typeof r === "string" ? JSON.parse(r) : r).content[0].text;
          });
          assert.equal(response, "pausiert");
          console.log("WebMCP", response);
          await act("mcp");
          await p.getByText("Timerstatus freigeben").waitFor();
          await act("close");
        }
        await act("resume");
        await wait("[data-act=pause]");
        await b.bringToFront();
        await wait("[data-act=pause]", b);
        const [active, activeFile] = await backup(b);
        assert(active.timer.start && !active.timer.paused);
        console.log("Backup Timer", active.timer.title);
        await p.close();
        console.log("Tab abgebrochen");
        await ctx.close();
        console.log("Profil beendet");
        await new Promise((ok) => setTimeout(ok, 1400));
        await open(profile, true);
        await wait("[data-act=pause]");
        assert.equal((await data()).timer.start, active.timer.start);
        assert.notEqual(await p.textContent("#clock"), "00:00:00");
        await act("stop");
        await wait("#what");
        assert.equal((await data()).entries.length, 2);
        console.log("Offline-Neustart OK");
        await ctx.setOffline(false);

        // Gegensätzliche Änderungen bei geöffnetem Dialog.
        b = await ctx.newPage();
        await goto(b);
        await fill("what", "Entwurf bleibt", b);
        await act("manual", b);
        await fill("title", "Dialog bleibt", b);
        await p.bringToFront();
        await act("quickProject");
        await fill("name", "Messprojekt");
        await fill("newClient", "Seifenwolke");
        await fill("rate", "90,25");
        await fill("budget", "200");
        await submit();
        await saved();
        await b.bringToFront();
        await wait("#err:not(:empty)", b);
        assert.equal(await b.inputValue("#title"), "Dialog bleibt");
        assert.equal(await b.inputValue("#what"), "Entwurf bleibt");
        await submit(b);
        await wait("#err:not(:empty)", b);
        assert.equal((await data(b)).entries.length, 2);
        await act("close", b);
        const [counterpart] = await backup(b);
        assert.equal(counterpart.projects[0].rate, 9025);
        await view("projects", b);
        await act("person", b);
        await fill("name", "Rolle 2", b);
        await fill("cost", "33,33", b);
        await fill("team", "Süd", b);
        await submit(b);
        await saved(b);
        await p.bringToFront();
        await p.waitForFunction(() => state.people.length === 2);
        assert.equal((await backup())[0].people[1].team, "Süd");
        await p.reload();
        await wait("#what");
        await b.reload();
        await wait("#what", b);
        await fill("what", "Konkurrenz A");
        await fill("what", "Konkurrenz B", b);
        await Promise.all(
          [p, b].map((w) =>
            w.evaluate(() =>
              document.querySelector("[data-act=start]").click(),
            ),
          ),
        );
        await p.bringToFront();
        await wait("[data-act=pause]");
        await b.bringToFront();
        await wait("[data-act=pause]", b);
        const [one] = await backup(),
          [two] = await backup(b);
        assert.deepEqual(one, two);
        assert.equal(one.entries.length, 2);
        assert(one.timer.title.startsWith("Konkurrenz"));
        await b.close();
        await p.bringToFront();
        if (browser === "chromium") {
          const cd = await ctx.newCDPSession(p);
          const crashed = p.waitForEvent("crash");
          cd.send("Page.crash").catch(() => {});
          await crashed;
          const other = await ctx.newPage();
          await goto(other);
          await p.close();
          p = other;
          await wait("[data-act=pause]");
          assert.deepEqual((await data()).timer, one.timer);
        }
        await act("adjust");
        await act("discard");
        await submit();
        await saved();
        await wait("#what");
        console.log("Konflikt, Tabwechsel, Rennen OK");
        const entry = async (
          title,
          start,
          end,
          project,
          person = "me",
          bad = false,
        ) => {
          await act("manual");
          await fill("title", title);
          await p.selectOption("#project", { label: project });
          await p.selectOption("#person", person);
          await fill("start", start);
          await fill("end", end);
          await submit();
          if (bad) {
            await wait("#err:not(:empty)");
            const msg = await p.innerText("#err");
            assert.match(msg, /Überlappung/);
            await act("close");
          } else await saved();
        };
        const person2 = (await data()).people[1].id;
        await entry(
          '=Tag; "1"',
          "2026-03-28T23:30",
          "2026-03-29T03:30",
          "Messprojekt",
          person2,
        );
        assert.equal((await data()).entries.at(-1).cost, 3333);
        await entry(
          "Kollision",
          "2026-03-29T03:00",
          "2026-03-29T04:05",
          "Messprojekt",
          person2,
          true,
        );
        await view("projects");
        await p
          .locator('[data-act=project][data-id]:not([data-id=""])')
          .click();
        assert(await p.locator("#fixed").isDisabled());
        assert.equal(await p.locator("[data-act=delete]").count(), 0);
        await fill("rate", "120");
        await submit();
        await saved();
        await view("journal");
        await entry(
          "Oktober",
          "2026-10-25T01:30",
          "2026-10-25T03:30",
          "Messprojekt",
          person2,
        );
        const checks = await p.evaluate(() => {
          const march = pieces("2026-03-28", "2026-03-29"),
            oct = pieces("2026-10-25", "2026-10-25");
          let gap = false;
          try {
            localTime("2026-03-29T02:30", false);
          } catch {
            gap = true;
          }
          return [
            sum(march),
            sum(oct),
            sum(pieces("2026-03-28", "2026-03-28")),
            sum(pieces("2026-03-29", "2026-03-29")),
            benefit(0, 3333),
            gap,
            localTime("2026-10-25T02:30", true) -
              localTime("2026-10-25T02:30", false),
            charge(1, 1800),
          ];
        });
        console.log("Rechnung", checks);
        assert.deepEqual(checks, [
          { sec: 10800, bill: 10800, rev: 27075, cost: 9999 },
          { sec: 10800, bill: 10800, rev: 36000, cost: 9999 },
          { sec: 1800, bill: 1800, rev: 4513, cost: 1667 },
          { sec: 9000, bill: 9000, rev: 22562, cost: 8332 },
          "–",
          true,
          3600,
          1,
        ]);
        await view("projects");
        await act("project");
        await fill("name", "Pauschale");
        await p.check("#fixed");
        await fill("fee", "840");
        await submit();
        await saved();
        await view("journal");
        await entry(
          "Erste",
          "2026-03-28T23:30",
          "2026-03-29T01:00",
          "Pauschale",
        );
        await entry(
          "Zweite",
          "2026-03-30T12:00",
          "2026-03-30T14:00",
          "Pauschale",
          person2,
        );
        await view("report");
        await fill("ffrom", "2026-03-28");
        await fill("fto", "2026-10-25");
        await p.selectOption("#fgroup", "client");
        await p.selectOption("#fgroup", "team");
        await p.selectOption("#fgroup", "person");
        await p.selectOption("#fgroup", "project");
        assert.equal(await p.evaluate(() => sum(selected()).rev), 147075);
        await p.selectOption("#fteam", { label: "Süd" });
        assert.equal(await p.evaluate(() => sum(selected()).rev), 63075);
        await p.selectOption("#fteam", "");
        await p.selectOption("#fclient", { label: "Seifenwolke" });
        assert.equal(await p.evaluate(() => sum(selected()).rev), 63075);
        await p.selectOption("#fclient", "");
        await p.selectOption("#fperson", person2);
        await p.selectOption("#fproject", { label: "Pauschale" });
        assert.equal(await p.evaluate(() => sum(selected()).rev), 0);
        await p.selectOption("#fperson", "");
        assert.equal(await p.evaluate(() => sum(selected()).rev), 84000);
        await p.selectOption("#fproject", "");
        await shot("rechnung");
        await p.evaluate(() => {
          window.printFired = false;
          addEventListener("beforeprint", () => (window.printFired = true), {
            once: true,
          });
        });
        await act("print");
        console.log("beforeprint", await p.evaluate(() => window.printFired));
        const csv = fs.readFileSync(await download("csv"), "utf8");
        assert(csv.includes("270,75;99,99;170,76"));
        assert(csv.includes("360,00;99,99;260,01"));
        assert(csv.includes('"\u0027=Tag; ""1"""'));
        assert.equal(csv.match(/840,00/g).length, 2);
        if (browser === "chromium")
          await p.pdf({
            path: path.join(dir, id + ".pdf"),
            preferCSSPageSize: true,
          });
        await act("clearFilters");
        await act("periodDay");
        await act("periodWeek");
        await act("periodMonth");
        await view("projects");
        await p.locator('[data-act=project]:not([data-id=""])').first().click();
        await p.check("#archived");
        await submit();
        await saved();
        assert((await data()).projects[0].archived);
        await view("journal");
        assert(!(await p.innerText("#target")).includes("Messprojekt"));
        console.log("CSV, Filter, Archiv OK");
        const sample = {
          format: "arbeitsschritte/1",
          tasks: [
            {
              id: "ext/<0>",
              title: "<img src=x onerror=alert()>",
              due: "2027-01-19",
              project: "Pauschale",
              priority: 1,
            },
          ],
        };
        await view("tasks");
        await act("importTasks");
        await input({ ...sample, tasks: [...sample.tasks, ...sample.tasks] });
        await wait("#err:not(:empty)");
        await input({
          ...sample,
          tasks: [{ ...sample.tasks[0], due: "2027-02-31" }],
        });
        await wait("#err:not(:empty)");
        await input(sample);
        await wait("dialog [type=submit]");
        assert.equal(await p.locator("dialog img").count(), 0);
        await submit();
        await saved();
        await act("importTasks");
        await input(sample);
        await wait("#replace");
        await submit();
        await wait("#err:not(:empty)");
        await p.check("#replace");
        await submit();
        await saved();
        assert.equal((await data()).tasks.length, 1);
        await act("taskStart");
        await wait("[data-act=pause]");
        assert.equal((await data()).timer.task, "ext/<0>");
        await p.waitForTimeout(1100);
        await act("change");
        await fill("title", "Nacharbeit");
        await submit();
        await saved();
        await p.waitForTimeout(1100);
        await act("stop");
        await wait("#what");
        await view("tasks");
        await act("done");
        await p.getByText("Erledigt ✓").waitFor();
        await act("exportTasks");
        const taskFile = await download("");
        const work = JSON.parse(fs.readFileSync(taskFile));
        assert.deepEqual(work, {
          format: "arbeitsschritte/1",
          tasks: [
            {
              ...sample.tasks[0],
              done: true,
              notes: "",
              durationMinutes: 30,
              assignee: "",
            },
          ],
        });
        await view("journal");
        await act("editEntry");
        await fill("title", "Korrektur");
        await submit();
        await saved();
        const [beforeDelete] = await backup();
        assert(beforeDelete.entries.some((e) => e.title === "Korrektur"));
        await act("editEntry");
        await act("delete");
        await submit();
        await saved();
        const [afterDelete, deletedFile] = await backup();
        assert.equal(
          beforeDelete.entries.length - 1,
          afterDelete.entries.length,
        );
        await act("data");
        await act("history");
        await submit();
        await saved();
        assert.deepEqual(await data(), beforeDelete);
        await ctx.close();
        await open(profile + "-fresh");
        assert.equal((await data()).entries.length, 0);
        const restore = async (file) => {
          await act("data");
          await act("importBackup");
          await input(file);
          await wait("dialog [type=submit]");
          await submit();
          await saved();
        };
        await act("data");
        await act("importBackup");
        await input(taskFile);
        await wait("#err:not(:empty)");
        await act("close");
        await act("data");
        await act("importBackup");
        await input({
          format: "zeitbilanz/1",
          data: { ...afterDelete, currency: "USD" },
        });
        await wait("#err:not(:empty)");
        await act("close");
        await restore(deletedFile);
        assert.deepEqual(await data(), afterDelete);
        await restore(activeFile);
        assert.deepEqual(await data(), active);
        await act("adjust");
        await act("discard");
        await submit();
        await saved();
        await view("tasks");
        await act("importTasks");
        await input(taskFile);
        await wait("dialog [type=submit]");
        await submit();
        await saved();
        assert.deepEqual((await data()).tasks, work.tasks);
        console.log("Löschfall, Verlauf, Wiederimport und Aufgaben OK");

        // Ergänzende Bedienwege, Korrekturen und Löschsperren.
        await act("task");
        await fill("name", "Lokale Aufgabe");
        await fill("project", "Unbekannt");
        await submit();
        await saved();
        await act("taskStart");
        await wait("#err:not(:empty)");
        await submit();
        await saved();
        await wait("[data-act=pause]");
        await act("adjust");
        await fill("title", "Neue Tätigkeit");
        await submit();
        await saved();
        assert.equal((await data()).timer.title, "Neue Tätigkeit");
        await act("adjust");
        await act("discard");
        await submit();
        await saved();
        await view("tasks");
        await p.locator('[data-act=task]:not([data-id=""])').first().click();
        await act("delete");
        await submit();
        await saved();
        assert.equal((await data()).tasks.length, 1);
        await view("projects");
        for (const k of ["client", "person", "project"]) {
          await act(k);
          await fill("name", "Temporär");
          await submit();
          await saved();
          const button = p
            .locator(".item")
            .filter({ hasText: "Temporär" })
            .locator('[data-act="' + k + '"]');
          await button.click();
          await fill("name", "Temporär 2");
          await submit();
          await saved();
          await button.click();
          await act("delete");
          await submit();
          await saved();
          assert.equal(await button.count(), 0);
        }
        await view("journal");
        await act("details");
        await fill("tags", "Büro, Fokus");
        await submit();
        await saved();
        await fill("what", "Mit Enter");
        await p.press("#what", "Enter");
        await wait("[data-act=pause]");
        await p.waitForTimeout(1100);
        await act("stop");
        await wait("#what");
        assert.equal((await data()).entries.at(-1).tags, "Büro, Fokus");
        await act("repeat");
        await wait("[data-act=pause]");
        await act("adjust");
        await act("discard");
        await submit();
        await saved();
        await act("prev");
        await act("next");
        await act("day");
        await act("today");
        await act("dailyReport");
        await wait("#fgroup");
        await view("journal");
        await act("manual");
        await p.keyboard.press("Escape");
        await saved();
        await view("projects");
        await act("project");
        await fill("name", "Nullsatz");
        await submit();
        await saved();
        await view("journal");
        await entry(
          "Nicht bezahlt",
          "2026-02-01T10:00",
          "2026-02-01T11:00",
          "Nullsatz",
        );
        await act("editEntry");
        await fill("cost", "12,55");
        await p.uncheck("#bill");
        await submit();
        await saved();
        await view("projects");
        await act("projectReport");
        await wait("#fgroup");
        assert.deepEqual(await p.evaluate(() => sum(selected())), {
          sec: 3600,
          rev: 0,
          cost: 1255,
          bill: 0,
        });
        assert((await p.innerText(".metrics")).includes("-12,55"));
        await view("journal");
        await act("data");
        await act("switchBook");
        await wait("[data-act=reset]");
        await act("switchBook");
        await wait("#mode:empty + #warning + main #what");
        console.log("Weitere Bedienwege und Nullumsatz OK");
        console.log("OK", id);
        assert.deepEqual(errors, []);
      } catch (e) {
        console.error(
          errors,
          await p
            ?.locator("body")
            .innerText({ timeout: 1500 })
            .catch(() => ""),
        );
        throw e;
      } finally {
        await ctx?.close();
      }
    }
};
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());
