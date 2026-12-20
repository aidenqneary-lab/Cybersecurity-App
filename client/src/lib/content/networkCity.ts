/**
 * World 6: Network City ("How the internet really works"). Specialist, ages 10+.
 *
 * Goals: packets, routers and ISPs; IP addresses and DNS; what HTTPS and certificates
 * do (and don't) guarantee; public Wi-Fi, evil twins, WPA3 and what a VPN does;
 * cookies, trackers and privacy settings; ports and firewalls.
 *
 * Sources: Code.org "How the Internet Works" video series (with Vint Cerf) and CSP
 * Unit 2 "HTTP and DNS"; Crash Course Computer Science #28–30 (networks, the
 * internet, the web); TryHackMe Pre Security "Network Fundamentals" / "How the Web
 * Works"; CYBER.org K-12 Computing Systems strand; NCSC and CISA guidance on public
 * Wi-Fi. Alice, Bob and Eve are the classic names security people use in examples.
 */
import type { Lesson } from "./types";

export const NETWORK_CITY_LESSONS: Lesson[] = [
  {
    id: "n1",
    title: "Internet 101",
    topic: "Packets and routers",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🕸️",
        heading: "A network of networks",
        body: "The internet is millions of networks **connected together**: homes, schools, companies, phone towers, even **cables under the ocean**. No single person owns it.",
      },
      {
        emoji: "📦",
        heading: "Everything travels in packets",
        body: "When you send a photo, it's chopped into tiny pieces called **packets**. Each packet has a **from** and **to** address, like an envelope. They're put back together at the other end.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "🖼️", label: "Your photo" },
            { icon: "📦", label: "Chopped into packets" },
            { icon: "🛣️", label: "Travel different routes" },
            { icon: "🧩", label: "Reassembled" },
          ],
        },
      },
      {
        emoji: "🚦",
        heading: "Routers are traffic directors",
        body: "**Routers** read each packet's address and send it a step closer to where it's going. Your home router talks to your **ISP** (Internet Service Provider), which connects you to everyone else.",
      },
      {
        emoji: "👂",
        heading: "Why security people care",
        body: "Packets pass through **lots of computers** on the way. If they aren't protected, someone along the path could **read** them. That's why we need **encryption**!",
        deeper:
          "Packets can take different routes and arrive out of order; TCP (Transmission Control Protocol) numbers them, reorders them and re-sends lost ones. Together, TCP/IP is the shared set of rules (protocols) that lets any device talk to any other. Vint Cerf and Bob Kahn designed it in the 1970s.",
      },
    ],
    quiz: [
      {
        q: "What are packets?",
        options: ["Small chunks of data, each with a from and to address", "Boxes your devices ship in", "A type of virus", "Internet passwords"],
        answer: 0,
        explain: "Data is chopped into labelled packets, sent, and rebuilt at the other end.",
      },
      {
        type: "order",
        q: "Put a message's journey in order.",
        steps: ["Your device splits the message into packets", "Your home router sends them to your ISP", "Routers pass them across the internet", "Your friend's device puts them back together"],
        explain: "Split, send, route, reassemble. That's every message, video and game move.",
      },
      {
        q: "Why should packets be encrypted?",
        options: [
          "They pass through many computers, and someone could read them",
          "To make them heavier",
          "So routers can't deliver them",
          "Because encryption makes Wi-Fi free",
        ],
        answer: 0,
        explain: "Encryption scrambles packets so only the right receiver can read them.",
      },
    ],
  },
  {
    id: "n2",
    title: "Addresses & DNS",
    topic: "IP addresses and the internet's phone book",
    kind: "lesson",
    xp: 20,
    cards: [
      {
        emoji: "🏠",
        heading: "IP addresses",
        body: "Every device online has an **IP address**, a number like **93.184.215.14**. It's how packets know where to go, like a street address for computers.",
      },
      {
        emoji: "📖",
        heading: "DNS: the internet's phone book",
        body: "Nobody remembers numbers, so we type names like **game.com**. **DNS** (Domain Name System) looks up the name and finds its IP address.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "⌨️", label: "You type game.com" },
            { icon: "📖", label: "DNS looks it up" },
            { icon: "🔢", label: "Gets 93.184.215.14" },
            { icon: "🌐", label: "Your browser connects" },
          ],
        },
      },
      {
        emoji: "🗺️",
        heading: "IPs can hint where you are",
        body: "An IP address can reveal your **rough location** (like your city) and your ISP. That's one reason not to click random links: some trackers collect IPs.",
      },
      {
        emoji: "💻",
        heading: "Try it like a pro",
        body: "Network pros use commands to look things up. Here's what a DNS lookup looks like in a terminal.",
        visual: {
          kind: "terminal",
          title: "Terminal",
          lines: ["$ nslookup example.com", "Name:    example.com", "Address: 93.184.215.14", "# The name was turned into an IP address!"],
        },
        deeper:
          "IPv4 addresses (four numbers 0–255) ran out, so IPv6 uses much longer addresses like 2606:2800:21f:cb07::1. Attackers can poison DNS answers or register look-alike domains, which is why DNS security (DNSSEC) and secure DNS (DNS over HTTPS) exist.",
      },
    ],
    quiz: [
      {
        q: "What does DNS do?",
        options: ["Turns website names into IP addresses", "Blocks all viruses", "Makes Wi-Fi faster", "Stores your passwords"],
        answer: 0,
        explain: "DNS is the phone book: name in, number out.",
      },
      {
        type: "match",
        q: "Match each part of the internet to its job.",
        pairs: [
          { left: "IP address", right: "A device's number address" },
          { left: "DNS", right: "Looks up names to find numbers" },
          { left: "Router", right: "Directs packets toward their goal" },
          { left: "ISP", right: "Company that connects you to the internet" },
        ],
        explain: "Together they get every packet where it needs to go.",
      },
      {
        q: "What can a website learn from your IP address?",
        options: ["Your rough location and internet provider", "Your password", "Your full name and birthday", "Nothing at all"],
        answer: 0,
        explain: "IPs reveal roughly where you are and who your ISP is, not your name or password.",
      },
    ],
  },
  {
    id: "n3",
    title: "HTTPS & the Padlock",
    topic: "Encrypted connections and certificates",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "📮",
        heading: "HTTP is a postcard",
        body: "Old **HTTP** sends web pages like a **postcard**: anyone handling it along the way can read it, including passwords you type.",
      },
      {
        emoji: "✉️",
        heading: "HTTPS is a sealed envelope",
        body: "**HTTPS** (the S is for **Secure**) **encrypts** the connection, so snoops in the middle only see scrambled gibberish.",
        visual: {
          kind: "compare",
          left: { title: "http://", tone: "bad", items: ["Like a postcard", "Readable on the way", "Never type passwords"] },
          right: { title: "https:// 🔒", tone: "good", items: ["Like a sealed envelope", "Scrambled on the way", "Needed for logins"] },
        },
      },
      {
        emoji: "🪪",
        heading: "Certificates: the site's ID card",
        body: "HTTPS sites show a **certificate**, a digital ID card that proves you're connected to the **real owner of that address**, not an imposter in the middle.",
      },
      {
        emoji: "⚠️",
        heading: "Remember Link Detective!",
        body: "The padlock proves the connection is **private** and that you're talking to **that address**. It doesn't prove the address is honest. **g4me.com** can have a padlock too!",
        visual: {
          kind: "browser",
          url: "https://g4me-rewards.com/login",
          secure: true,
          title: "Free Rewards Login",
          body: "Padlock ✔️ … but this isn't the real game site!",
          warning: "Padlock ≠ trustworthy",
        },
        deeper:
          "HTTPS uses TLS (Transport Layer Security). Your browser and the server agree on secret keys using public-key cryptography (you'll learn this in Cipher Citadel), then encrypt everything. Certificates are signed by Certificate Authorities your browser already trusts. If a certificate is wrong, the browser shows a big warning page: don't click past it.",
      },
    ],
    quiz: [
      {
        q: "What's the difference between http and https?",
        options: [
          "https encrypts the connection so snoops can't read it",
          "https sites are always honest",
          "http is faster and safer",
          "There's no difference",
        ],
        answer: 0,
        explain: "The S means the data is encrypted in transit. It's not a promise about who runs the site.",
      },
      {
        q: "Your browser shows a big red \"Your connection is not private\" page. What should you do?",
        options: ["Go back, don't continue, and tell a grown-up", "Click \"Proceed anyway\"", "Type your password quickly", "Turn off your antivirus"],
        answer: 0,
        explain: "That warning means the site's ID card doesn't check out. It could be an imposter.",
      },
      {
        type: "sort",
        q: "What does the padlock 🔒 prove?",
        bins: ["Proves it", "Doesn't prove it"],
        items: [
          { text: "The connection is encrypted", bin: 0, why: "That's exactly what HTTPS does." },
          { text: "The site is honest", bin: 1, why: "Scam sites get padlocks too." },
          { text: "You're connected to the address in the bar", bin: 0, why: "The certificate checks that." },
          { text: "The address is the real company", bin: 1, why: "Lookalike addresses can have padlocks." },
        ],
        explain: "Padlock = private connection to that address. You still have to check the address!",
      },
    ],
  },
  {
    id: "nr",
    title: "Recharge Station",
    topic: "Network City review",
    kind: "review",
    xp: 25,
    cards: [
      {
        emoji: "🔋",
        heading: "City recharge",
        body: "Network City runs on memory too. Let's reload your **packets** of knowledge!",
      },
      {
        emoji: "📖",
        heading: "Key fact: DNS",
        body: "**DNS** turns names into **IP addresses**. Routers deliver **packets** to those addresses.",
      },
      {
        emoji: "✉️",
        heading: "Key fact: HTTPS",
        body: "**HTTPS = sealed envelope.** It's private, but it doesn't make a site honest.",
      },
    ],
    quiz: [
      {
        q: "You type game.com. What happens first?",
        options: ["DNS finds game.com's IP address", "The game downloads instantly", "Your password is sent", "A router deletes the packets"],
        answer: 0,
        explain: "Before connecting, your device asks DNS for the address.",
      },
    ],
  },
  {
    id: "n4",
    title: "Wi-Fi Wisdom",
    topic: "Public Wi-Fi, evil twins and VPNs",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "📶",
        heading: "Wi-Fi is radio",
        body: "Wi-Fi sends data through the **air** as radio waves. Anyone nearby can pick up the signal, so good Wi-Fi is **password-protected** and **encrypted** (look for **WPA2** or **WPA3**).",
      },
      {
        emoji: "☕",
        heading: "Public Wi-Fi caution",
        body: "Café, airport and hotel Wi-Fi is shared with **strangers**. Stick to **HTTPS** sites, avoid logging in to important accounts, and let a grown-up decide when to use it.",
      },
      {
        emoji: "👯",
        heading: "The evil twin",
        body: "An attacker can set up a fake hotspot with a real-sounding name, like \"**Airport_Free_WiFi**\". Connect, and they can watch your traffic. Ask staff for the **real network name**.",
        visual: {
          kind: "compare",
          left: { title: "Real network", tone: "good", items: ["CoffeeCorner-Guest", "Name from the staff", "Password on the counter"] },
          right: { title: "Evil twin?", tone: "bad", items: ["CoffeeCorner-FREE", "Just appeared", "No password, strongest signal"] },
        },
      },
      {
        emoji: "🚇",
        heading: "What a VPN does",
        body: "A **VPN** builds an encrypted **tunnel** from your device to the VPN company. It hides your traffic from the local network, but the **VPN company** can see it, and it **doesn't** stop phishing or malware.",
        deeper:
          "Home routers should use WPA3 (or WPA2-AES), a strong unique Wi-Fi password, a changed admin password, and updated firmware. A guest network keeps visitors and smart gadgets separate from your main devices. Phones can be set to forget networks and not auto-join open ones.",
      },
    ],
    quiz: [
      {
        q: "At the airport you see \"Airport_Free_WiFi\" and \"Airport-Guest\". What's the safest move?",
        options: ["Ask airport staff which one is real", "Join the one with the strongest signal", "Join both", "Join whichever has no password"],
        answer: 0,
        explain: "Evil twins copy real-sounding names. Check the real name with staff.",
      },
      {
        q: "What does a VPN NOT protect you from?",
        options: ["Phishing links and malware downloads", "People on the same café Wi-Fi seeing your traffic", "Your local network reading your data", "Snooping on public hotspots"],
        answer: 0,
        explain: "A VPN encrypts the tunnel, but you can still click a bad link or download malware.",
      },
      {
        type: "sort",
        q: "Wise on public Wi-Fi, or risky?",
        bins: ["Wise", "Risky"],
        items: [
          { text: "Reading news on an https site", bin: 0, why: "HTTPS keeps it private." },
          { text: "Joining a random open network called \"FREE WIFI\"", bin: 1, why: "Could be an evil twin." },
          { text: "Using your phone's mobile data for a login", bin: 0, why: "Mobile data isn't shared with café strangers." },
          { text: "Clicking past a certificate warning", bin: 1, why: "That warning could mean someone is in the middle." },
        ],
        explain: "Use HTTPS, check network names, and never ignore browser warnings.",
      },
    ],
  },
  {
    id: "n5",
    title: "Cookies & Trackers",
    topic: "Online tracking and privacy settings",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "🍪",
        heading: "Cookies (not the tasty kind)",
        body: "A **cookie** is a small file a website saves in your browser. It can keep you **logged in** or remember your **cart**. Useful!",
      },
      {
        emoji: "🕵️",
        heading: "Trackers follow you around",
        body: "**Third-party cookies** and trackers come from **other companies** placed on many sites. They can follow you from page to page to build a **profile** of what you like, for ads.",
        visual: {
          kind: "flow",
          steps: [
            { icon: "👟", label: "Shoe site" },
            { icon: "🎮", label: "Game site" },
            { icon: "📰", label: "News site" },
            { icon: "📋", label: "Tracker's profile of you" },
          ],
          caption: "One tracker, many sites",
        },
      },
      {
        emoji: "🕶️",
        heading: "Incognito isn't invisible",
        body: "**Private / incognito** mode doesn't save history **on your device**. But websites, your school or ISP can still see what you do.",
      },
      {
        emoji: "🎛️",
        heading: "Take control",
        body: "With a grown-up: tap \"**Reject non-essential**\" on cookie banners, check app **privacy settings**, turn off **location** for apps that don't need it, and limit **ad tracking**.",
        deeper:
          "Companies called data brokers buy and sell profiles built from browsing, apps and purchases. Laws like GDPR (Europe) and COPPA (US, for under-13s) limit what can be collected about kids. Browsers increasingly block third-party trackers by default, but fingerprinting (identifying your device by its settings) is a newer trick.",
      },
    ],
    quiz: [
      {
        q: "What does incognito mode do?",
        options: [
          "Doesn't save history on your device, but sites can still see you",
          "Makes you invisible online",
          "Blocks all viruses",
          "Hides your IP address from everyone",
        ],
        answer: 0,
        explain: "Incognito only stops your own device from saving history and cookies after you close it.",
      },
      {
        q: "A cookie banner pops up. Which button keeps the most privacy?",
        options: ["Reject non-essential cookies", "Accept all", "Close the whole browser forever", "Accept all and share with partners"],
        answer: 0,
        explain: "Essential cookies keep the site working; rejecting the rest limits tracking.",
      },
      {
        q: "How do trackers learn so much about you?",
        options: [
          "The same tracker sits on many sites and connects your visits",
          "They read your mind",
          "They guess randomly",
          "Your device tells them your name",
        ],
        answer: 0,
        explain: "One tracker on lots of sites can link your browsing into a profile.",
      },
    ],
  },
  {
    id: "n6",
    title: "Ports & Firewalls",
    topic: "How firewalls filter traffic",
    kind: "lesson",
    xp: 25,
    cards: [
      {
        emoji: "🚪",
        heading: "Ports are doors",
        body: "If an IP address is a **building**, **ports** are its numbered **doors**. Different services use different doors: websites use **443** (HTTPS), email uses others.",
        visual: {
          kind: "grid",
          items: [
            { icon: "🌐", label: "Port 443", desc: "HTTPS websites" },
            { icon: "📄", label: "Port 80", desc: "Plain HTTP" },
            { icon: "🔑", label: "Port 22", desc: "SSH remote login" },
            { icon: "📖", label: "Port 53", desc: "DNS lookups" },
          ],
        },
      },
      {
        emoji: "🧱",
        heading: "Firewalls are guards",
        body: "A **firewall** checks traffic against **rules**: allow this, block that. It keeps unwanted visitors from knocking on doors they shouldn't.",
      },
      {
        emoji: "📋",
        heading: "Firewall rules",
        body: "Rules say what's **allowed** and **denied**. A good default: **block everything** coming in unless it's needed.",
        visual: {
          kind: "terminal",
          title: "Firewall rules",
          lines: ["ALLOW  out  443  # browse secure websites", "ALLOW  out  53   # DNS lookups", "DENY   in   22   # no remote logins from outside", "DENY   in   *    # block everything else coming in"],
        },
      },
      {
        emoji: "🏠",
        heading: "You already have one!",
        body: "Your **home router** and your computer's operating system have **built-in firewalls**. Keep them **on**.",
        deeper:
          "Firewalls can filter by address and port, or inspect traffic more deeply (next-generation firewalls). Every open port is a possible way in, so security teams close ports they don't need. That idea, reducing the \"attack surface\", shows up everywhere in security.",
      },
    ],
    quiz: [
      {
        q: "In the building analogy, what are ports?",
        options: ["Numbered doors for different services", "The building's address", "The security guard", "The building's windows"],
        answer: 0,
        explain: "IP = building address, ports = doors, firewall = guard checking who uses each door.",
      },
      {
        q: "What does a firewall do?",
        options: ["Allows or blocks traffic based on rules", "Puts out fires in data centers", "Makes your internet faster", "Stores backups"],
        answer: 0,
        explain: "Firewalls follow allow/deny rules to filter traffic.",
      },
      {
        q: "Which firewall default is the safest for incoming traffic?",
        options: ["Block everything unless it's needed", "Allow everything", "Allow everything on weekends", "Turn the firewall off"],
        answer: 0,
        explain: "\"Deny by default\" means only the doors you need are open.",
      },
    ],
  },
  {
    id: "nb",
    title: "Boss: The Eavesdropper",
    topic: "Network City review",
    kind: "boss",
    xp: 70,
    cards: [
      {
        emoji: "👂",
        heading: "Eve the Eavesdropper is listening!",
        body: "Eve has set up shop in the middle of Network City, trying to **listen in** on packets. Keep the city's traffic **encrypted**, **checked** and **guarded**!",
        visual: {
          kind: "flow",
          steps: [
            { icon: "👧", label: "Alice" },
            { icon: "👂", label: "Eve listens…" },
            { icon: "👦", label: "Bob" },
          ],
          caption: "Encryption makes Eve hear only gibberish",
        },
      },
    ],
    quiz: [
      {
        q: "Eve sets up a hotspot called \"Library_WiFi_FREE\". What's her attack called?",
        options: ["An evil twin", "A firewall", "A cookie", "A DNS lookup"],
        answer: 0,
        explain: "A fake hotspot pretending to be real is an evil twin.",
      },
      {
        q: "If Alice sends a message over HTTPS and Eve captures the packets, what does Eve see?",
        options: ["Scrambled, encrypted data", "The whole message", "Alice's password in plain text", "Nothing travels at all"],
        answer: 0,
        explain: "Encryption turns the packets into gibberish for anyone but Bob.",
      },
      {
        type: "match",
        q: "Match the defense to the problem it solves.",
        pairs: [
          { left: "HTTPS", right: "Snoops reading web traffic" },
          { left: "Firewall", right: "Unwanted traffic knocking on ports" },
          { left: "Rejecting trackers", right: "Being followed across sites" },
          { left: "Checking the network name", right: "Evil twin hotspots" },
        ],
        explain: "Different attacks need different shields.",
      },
      {
        q: "A site has a padlock but the address is gamee-login.net. Is it safe to log in to your game?",
        options: ["No: the connection is private, but it isn't the real game site", "Yes, padlocks mean safe", "Yes, if the page looks right", "Only on public Wi-Fi"],
        answer: 0,
        explain: "The padlock protects the connection, not the honesty of the address.",
      },
    ],
  },
];
