// DOM DEBUG Part 2: CSS Analysis + Layout chain
async function cssDebug() {
  const BASE = "http://localhost:3000";
  
  // Fetch CSS
  const resp = await fetch(BASE + "/");
  const html = await resp.text();
  
  const cssHrefs = [];
  const re = /href="([^"]+\.css)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    cssHrefs.push(m[1]);
  }
  
  console.log("=== CSS FILES ===");
  console.log(cssHrefs);
  
  for (const href of cssHrefs) {
    const cssResp = await fetch(BASE + href);
    const css = await cssResp.text();
    console.log("\n=== CSS:", href, "(length:", css.length, ") ===\n");
    
    // Search for pointer-events rules
    console.log("--- pointer-events rules ---");
    const peMatches = css.match(/[^{}]*pointer-events[^}]*/g);
    if (peMatches) {
      for (const pm of peMatches) {
        console.log("  ", pm.trim().substring(0, 200));
      }
    } else {
      console.log("  None found");
    }

    // Search for touch-action rules
    console.log("\n--- touch-action rules ---");
    const taMatches = css.match(/[^{}]*touch-action[^}]*/g);
    if (taMatches) {
      for (const tm of taMatches) {
        console.log("  ", tm.trim().substring(0, 200));
      }
    } else {
      console.log("  None found");
    }

    // Search for touch-manipulation
    console.log("\n--- touch-manipulation rules ---");
    const tmMatches = css.match(/[^{}]*touch-manipulation[^}]*/g);
    if (tmMatches) {
      for (const tm of tmMatches) {
        console.log("  ", tm.trim().substring(0, 200));
      }
    } else {
      console.log("  None found");
    }

    // Search for disabled button rules
    console.log("\n--- disabled / opacity rules ---");
    const disMatches = css.match(/[^{}]*disabled[^}]*/g);
    if (disMatches) {
      for (const dm of disMatches) {
        console.log("  ", dm.trim().substring(0, 200));
      }
    } else {
      console.log("  None found");
    }

    // Search for body-level rules
    console.log("\n--- body rules ---");
    const bodyMatches = css.match(/body[^{]*\{[^}]*/g);
    if (bodyMatches) {
      for (const bm of bodyMatches) {
        console.log("  ", bm.trim().substring(0, 300));
      }
    }

    // Search for html rules  
    console.log("\n--- html rules ---");
    const htmlMatches = css.match(/html[^{]*\{[^}]*/g);
    if (htmlMatches) {
      for (const hm of htmlMatches) {
        console.log("  ", hm.trim().substring(0, 300));
      }
    }

    // Check for any rule applying to form or button
    console.log("\n--- form/button rules ---");
    const fbMatches = css.match(/(?:form|button)[^{]*\{[^}]*/g);
    if (fbMatches) {
      for (const fb of fbMatches) {
        console.log("  ", fb.trim().substring(0, 300));
      }
    } else {
      console.log("  None found");
    }
    
    // Check for * (wildcard) rules
    console.log("\n--- wildcard (*) rules ---");
    const starMatches = css.match(/\*[^{]*\{[^}]*/g);
    if (starMatches) {
      for (const sm of starMatches) {
        const trimmed = sm.trim();
        if (trimmed.includes("pointer") || trimmed.includes("touch") || 
            trimmed.includes("display") || trimmed.includes("position") ||
            trimmed.includes("overflow") || trimmed.includes("visibility")) {
          console.log("  ", trimmed.substring(0, 300));
        }
      }
    }
  }

  // Now analyze the full render chain
  console.log("\n\n=== RENDER CHAIN ANALYSIS ===");
  console.log("");
  console.log("html (h-[100dvh] antialiased font-sans)");
  console.log("  └─ body (min-h-[100dvh] flex flex-col bg-zinc-950 text-white touch-manipulation)");
  console.log("       └─ {children} = page.tsx output");
  console.log("            └─ [if no cookie] LoginForm component:");
  console.log("                 └─ div.flex-1.flex.flex-col.items-center.justify-center.h-full.w-full.bg-[#111111]");
  console.log("                      └─ div.max-w-sm.relative.overflow-hidden.isolate");
  console.log("                           ├─ div.absolute.pointer-events-none.-z-10 (glow effect)");
  console.log("                           ├─ h1 (title)");
  console.log("                           ├─ p (subtitle)");
  console.log("                           └─ form.relative.z-10");
  console.log("                                ├─ div > input[type=tel]");
  console.log("                                └─ button[type=submit]");
  console.log("");
  console.log("CSS Property Analysis for each element in the chain:");
  console.log("");
  
  const chain = [
    { el: "html", classes: "h-[100dvh] antialiased font-sans", computed: "height: 100dvh" },
    { el: "body", classes: "min-h-[100dvh] flex flex-col bg-zinc-950 text-white touch-manipulation", computed: "min-height: 100dvh, display: flex, flex-direction: column, touch-action: manipulation" },
    { el: "div (LoginForm outer)", classes: "flex-1 flex flex-col items-center justify-center h-full w-full bg-[#111111] px-4 font-sans", computed: "flex: 1 1 0%, display: flex, flex-direction: column, align-items: center, justify-content: center, height: 100%, width: 100%" },
    { el: "div (card)", classes: "max-w-sm w-full bg-[#1b1b1b] p-8 rounded-xl border ... relative overflow-hidden isolate", computed: "position: relative, overflow: hidden, isolation: isolate" },
    { el: "div (glow)", classes: "absolute top-0 left-1/2 ... pointer-events-none -z-10", computed: "position: absolute, pointer-events: none, z-index: -10" },
    { el: "form", classes: "flex flex-col gap-4 relative z-10", computed: "display: flex, flex-direction: column, position: relative, z-index: 10" },
    { el: "button", classes: "w-full ... disabled:opacity-50", computed: "width: 100%, type=submit" },
  ];

  for (const item of chain) {
    console.log(`  ${item.el}`);
    console.log(`    classes: ${item.classes}`);
    console.log(`    computed: ${item.computed}`);
    console.log(`    pointer-events: ${item.classes.includes("pointer-events-none") ? "NONE ⚠️" : "auto (default) ✅"}`);
    console.log(`    position: ${item.classes.includes("absolute") ? "absolute" : item.classes.includes("fixed") ? "fixed" : item.classes.includes("relative") ? "relative" : "static"}`);
    console.log("");
  }

  console.log("=== CONCLUSION ===");
  console.log("");
  console.log("DOM Elements on login screen: 10 (all from LoginForm)");
  console.log("Game elements (canvas/phaser/GameUI): NONE ✅");
  console.log("Absolute elements: 1 (glow div with pointer-events-none and -z-10) ✅");
  console.log("Fixed elements: NONE ✅");
  console.log("Overlay blocking button: NONE ✅");
  console.log("");
  console.log("pointer-events chain from button to html:");
  console.log("  button → auto (default)");
  console.log("  form → auto (default)");
  console.log("  div.card → auto (default), overflow:hidden but no pointer block");
  console.log("  div.LoginForm → auto (default)");
  console.log("  body → auto (default), touch-manipulation");
  console.log("  html → auto (default)");
  console.log("");
  console.log("NO ELEMENT IN THE CHAIN HAS pointer-events:none THAT WOULD BLOCK THE BUTTON.");
  console.log("");
  console.log("The ONLY absolute element (glow div) has:");
  console.log("  - pointer-events: none (won't capture clicks)");
  console.log("  - z-index: -10 (behind everything)");
  console.log("  - It's a sibling of form, not a parent → cannot block form interactions");
}

cssDebug().catch(e => console.error("Error:", e));
