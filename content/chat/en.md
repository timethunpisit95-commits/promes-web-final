---
# Questions and answers about Promes (English) — edit the text inside the quotes
# Not connected to an AI: what the visitor types is compared with keys and hints, and the closest answer is shown. If nothing is close, "outside" is shown.
# id must match th.md. See th.md for what each field means.
title: "What would you like to know about Promes?"
hint: "Type a question or choose one"
greeting: "Hello. What would you like to know about Promes? Type a question or choose one below."
outside: "That is outside what this website covers. Try asking about our solutions, Dify or services, or choose a question below."
items:
  # ---------- Suggested questions ----------
  - id: what
    suggest: true
    q: "What does Promes do?"
    a: "Promes builds AI solutions for Thai government agencies, from consulting to production systems, on the Dify platform."
    links: [{ label: "About us", path: "/about" }]
    keys: ["what promes do", "what is promes", "who is promes", "who are you guys", "about promes", "about the company", "about your company", "what does your company do"]
    hints: ["company", "about us", "business"]
  - id: solutions
    suggest: true
    q: "What solutions do you offer?"
    a: "Six areas for government agencies:"
    list:
      - "AI Chatbot and Knowledge Management"
      - "Document AI"
      - "Meeting and Call Center Analytics"
      - "News and Research Intelligence"
      - "Data Platform and Dashboard"
      - "AI Infrastructure"
    links: [{ label: "All solutions", path: "/solutions" }]
    keys: ["ai for government", "government ai", "ai systems", "what do you offer"]
    hints: ["government", "public sector", "artificial intelligence", "offer"]
  - id: dify
    suggest: true
    q: "What is Dify?"
    a: "Dify is an open-source platform for building AI applications such as chatbots, AI assistants and automated workflows. Processes are laid out on screen, so you do not have to program everything yourself."
    links: [{ label: "About Dify Thailand", path: "/dify" }]
    keys: ["dify do", "dify used", "llmops"]
    hints: ["dify", "platform", "open source"]
  - id: deploy
    suggest: true
    q: "Can it run in our own environment?"
    a: "Yes. There are three deployment options:"
    list: ["On-premise", "Government cloud", "Hybrid"]
    links: [{ label: "For government agencies", path: "/government#deployment" }]
    keys: ["our own environment", "own servers", "our servers", "self host", "self hosted", "private cloud", "deployment options"]
    hints: ["deploy", "install", "installation", "servers", "hosting"]
  - id: process
    suggest: true
    q: "How do you work?"
    a: "We work in five steps:"
    list: ["Consult: understand the problem and plan the project", "Design: decide how the system will work", "Develop: build the system and test it with its users", "Deliver: install the system and train its users", "MA: look after the system once it is delivered"]
    links: [{ label: "View services", path: "/services" }]
    keys: ["how do you work", "your process", "work process", "project steps", "start a project"]
    hints: ["process", "steps", "get started", "design", "delivery", "how it works"]
  - id: tree3
    suggest: true
    q: "Who is Tree(3) Intelligence?"
    a: "Tree(3) Intelligence is a Promes group company with AI products such as Tressence, which reads documents and extracts data from them using OCR and LLMs."
    links: [{ label: "View products", path: "/products" }]
    keys: ["group company", "subsidiary", "sister company", "your products"]
    hints: ["products"]
  - id: iso
    suggest: true
    q: "Which standards do you hold?"
    a: "Promes holds two standards:"
    list: ["ISO 9001:2015", "ISO/IEC 29110-4-1:2018"]
    links: [{ label: "Standards and certifications", path: "/government#standards" }]
    keys: ["certifications", "certificates", "standards do you hold"]
    hints: ["standard", "certified", "certification", "certificate", "quality"]
  - id: contact
    suggest: true
    q: "I'd like a consultation or a demo"
    a: "Fill in the contact form, choose the topic you are interested in and send it to the Promes team."
    links:
      - { label: "Request a consultation", path: "/contact?topic=solution" }
      - { label: "Request a demo", path: "/contact?intent=demo" }
    keys: ["contact you", "contact promes", "contact your team", "contact form", "get in touch", "talk to someone", "talk to a person", "sales team", "request a demo", "see a demo", "book a demo", "request a consultation", "free trial"]
    hints: ["contact", "consultation", "trial", "interested", "appointment"]

  # ---------- Solutions ----------
  - id: sol-chatbot
    q: "AI Chatbot and Knowledge Management"
    a: "Answers questions from citizens and officials, with the AI finding answers in the agency's own documents (RAG)."
    links: [{ label: "View details", path: "/solutions/ai-chatbot-knowledge-management" }]
    keys: ["knowledge base", "answer citizens", "virtual assistant"]
    hints: ["bot", "citizens", "knowledge"]
  - id: sol-document
    q: "Document AI"
    a: "Reads government documents with OCR and extracts data for further use, powered by Tressence."
    links: [{ label: "View details", path: "/solutions/document-ai" }]
    keys: ["read documents", "scan documents", "data extraction", "extract data", "digitize documents", "government documents", "read pdf", "read files", "read scanned"]
    hints: ["paperwork", "scan", "scanning"]
  - id: sol-meeting
    q: "Meeting and Call Center Analytics"
    a: "Summarises meetings and analyses recorded conversations."
    links: [{ label: "View details", path: "/solutions/meeting-call-center-analytics" }]
    keys: ["meeting summary", "meeting summaries", "summarize meetings", "summarise meetings", "minutes of meetings", "speech to text", "transcribe", "transcription", "call centre"]
    hints: ["voice", "audio", "calls"]
  - id: sol-news
    q: "News and Research Intelligence"
    a: "Summarises news, research and information on international trade."
    links: [{ label: "View details", path: "/solutions/news-research-intelligence" }]
    keys: ["news summary", "news summaries", "summarize news", "summarise news", "news monitoring", "research intelligence", "international trade"]
  - id: sol-data
    q: "Data Platform and Dashboard"
    a: "Brings data together and presents it as dashboards with Fuse."
    links: [{ label: "View details", path: "/solutions/data-platform-dashboard" }]
    keys: ["data analytics", "data visualization", "data analysis"]
    hints: ["charts", "analytics", "reports"]
  - id: sol-infra
    q: "AI Infrastructure"
    a: "LLM deployment for agencies, on-premise or on government cloud."
    links: [{ label: "View details", path: "/solutions/ai-infrastructure" }]
    keys: ["deploy llm", "host llm", "install llm"]

  # ---------- Product ----------
  - id: tressence
    q: "Tressence"
    a: "Tressence is a product of Tree(3) Intelligence. It reads documents and extracts data from them using OCR and LLMs. You can request a trial through the contact form."
    links:
      - { label: "View Tressence", path: "/products#tressence" }
      - { label: "Request a trial", path: "/contact?topic=product" }
    keys: []

  # ---------- Dify ----------
  - id: dify-status
    q: "Dify representative in Thailand"
    a: "Promes is the exclusive Dify representative in Thailand."
    links: [{ label: "Our status", path: "/dify#status" }]
    keys: ["dify representative", "dify reseller", "dify distributor", "official dify", "exclusive representative"]
    hints: ["representative", "reseller", "distributor", "exclusive"]
  - id: dify-llm
    q: "Which LLMs work with Dify?"
    a: "Several providers: hosted models such as GPT, Claude and Gemini, open-source models such as Llama, and models running on the agency's own servers."
    links: [{ label: "Dify capabilities", path: "/dify#capabilities" }]
    keys: ["which llm", "which llms", "which model", "which models", "llm providers", "supported models", "language model"]
    hints: ["llms", "models"]
  - id: dify-agent
    q: "Agents in Dify"
    a: "Build AI that picks its own tools and works through several steps. You set the agent's role, instructions and the tools it may use."
    links: [{ label: "Dify capabilities", path: "/dify#capabilities" }]
    keys: ["ai agents"]
  - id: dify-workflow
    q: "Workflows in Dify"
    a: "Lay out a process by connecting blocks on screen, add conditions, or code only where it is needed. Each step can be tested before going live."
    links: [{ label: "Dify capabilities", path: "/dify#capabilities" }]
    keys: ["without coding", "without programming", "drag and drop"]
    hints: ["automate", "coding", "programming"]
  - id: dify-rag
    q: "What is RAG?"
    a: "RAG lets the AI answer from the agency's own documents. Import files such as PDF and Word, and the system finds the relevant parts to answer from. Source documents can be shown alongside the answer."
    links: [{ label: "Dify capabilities", path: "/dify#capabilities" }]
    keys: ["search documents", "source documents", "answer from documents", "retrieval"]
  - id: dify-api
    q: "Can it connect to our existing systems?"
    a: "Yes. Apps built on Dify can be called through an API from websites, mobile apps or the agency's internal systems."
    links: [{ label: "Dify capabilities", path: "/dify#capabilities" }]
    keys: ["existing systems", "existing system", "connect to our", "legacy system", "integrations"]
    hints: ["connect"]
  - id: dify-services
    q: "Dify services"
    a: "Promes covers five areas around Dify:"
    list: ["Installation", "Customization", "Training", "Thai-language support", "MA"]
    links: [{ label: "View Dify services", path: "/dify#services" }]
    keys: ["dify services", "install dify", "dify installation", "customize dify", "dify customization", "dify support", "thai support", "thai language support"]
    hints: ["customize", "customization", "help"]
  - id: dify-why
    q: "Why does Dify suit the public sector?"
    a: "Three main reasons:"
    list: ["Data stays within the agency, because it can be installed on-premise", "It is auditable: you can review what users asked and what the system answered", "You are not locked in to a single LLM provider"]
    links: [{ label: "See the reasons", path: "/dify#public-sector" }]
    keys: ["why dify", "dify benefits", "benefits of dify", "dify advantages", "dify government", "dify public sector", "locked in"]
    hints: ["audit", "auditable"]
  - id: dify-edition
    q: "Dify editions and licensing"
    a: "Dify comes as Community, Enterprise and on-premise deployment. The website does not have licence details yet; please ask the Promes team."
    links: [{ label: "Ask about Dify", path: "/contact?topic=dify" }]
    keys: ["licence", "licensing", "dify edition", "dify editions", "dify version"]
    hints: ["edition", "editions"]

  # ---------- Services ----------
  - id: services
    q: "What services does Promes offer?"
    a: "Four services:"
    list: ["AI and Data Consulting", "AI system development and delivery", "Training and workshops", "Maintenance and support (MA)"]
    links: [{ label: "View services", path: "/services" }]
    keys: ["your services", "what services", "services promes", "build a system", "develop a system", "system development", "custom software"]
    hints: ["develop", "development"]
  - id: consulting
    q: "Can you help draft a TOR?"
    a: "Yes. Consulting covers studying requirements, preparing a plan and helping draft the scope of work. You can also request information for a TOR and reference price."
    links:
      - { label: "Information for a TOR", path: "/government#tor" }
      - { label: "Request information", path: "/contact?topic=solution" }
    keys: ["terms of reference", "scope of work", "procurement", "reference price"]
    hints: ["consultants", "bidding", "proposal"]
  - id: training
    q: "Do you offer training?"
    a: "Yes: AI/GPT workshops and Dify training, such as the basics of building AI apps, hands-on chatbots and workflows, and administration for IT teams."
    links:
      - { label: "View training", path: "/services#training" }
      - { label: "Ask about training", path: "/contact?topic=training" }
    keys: ["learn dify", "learn ai", "dify training", "dify course", "ai course", "ai training", "training course"]
    hints: ["course", "courses", "teach", "learn"]
  - id: ma
    q: "Do you look after the system after delivery?"
    a: "Yes. MA covers monitoring the system, fixing problems, updates and advice for users. Please ask the Promes team about its scope and term."
    links:
      - { label: "View MA", path: "/services#ma" }
      - { label: "Ask us", path: "/contact" }
    keys: ["after delivery", "after sales", "maintain the system", "system maintenance", "ongoing support", "support after", "after launch", "after go live"]
    hints: ["maintain", "warranty", "updates"]

  # ---------- Government ----------
  - id: security
    q: "Security and personal data (PDPA)"
    a: "The design step sets out the approach to security and personal data protection (PDPA), and on-premise deployment keeps data within the agency. Please ask the Promes team for more detail."
    links:
      - { label: "Security and PDPA", path: "/government#security" }
      - { label: "Ask us", path: "/contact" }
    keys: ["data security", "personal data", "data protection", "data privacy", "where is data stored", "data stored", "is our data safe", "data safe"]
    hints: ["secure", "safe", "confidential"]
  - id: company-docs
    q: "Company profile and registration details"
    a: "The website does not have a company profile file or registration details yet. Please ask the Promes team through the contact form."
    links: [{ label: "Request information", path: "/contact" }]
    keys: ["registration number", "company registration", "legal entity", "tax id"]

  # ---------- Company ----------
  - id: cases
    q: "Promes case studies"
    a: "See the case studies page. Project details and client names are still being prepared for publication."
    links: [{ label: "View case studies", path: "/case-studies" }]
    keys: ["your clients", "your customers", "past projects", "past work", "previous projects", "track record", "project examples"]
    hints: ["clients", "customers", "references", "experience"]
  - id: news
    q: "Promes news and events"
    a: "News and events such as AIEAT Meetup #2, Intel AI Summit 2024 and the AI Workshop for Jaymart are on the news page."
    links: [{ label: "View news", path: "/news" }]
    keys: ["promes news", "company news", "latest news from promes", "your events", "promes events"]
    hints: ["news", "events", "articles", "latest"]
  - id: careers
    q: "Jobs at Promes"
    a: "See the careers page. The website does not list open positions or how to apply yet."
    links: [{ label: "Careers", path: "/careers" }]
    keys: ["job openings", "open positions", "work for you", "work at promes", "jobs at promes", "are you hiring", "apply for a job"]
    hints: ["jobs", "careers", "hiring", "internship", "vacancy", "vacancies", "salary"]
  - id: address
    q: "Where is Promes?"
    a: "The website does not have the office address or map yet. Please ask the Promes team through the contact form."
    links: [{ label: "Contact us", path: "/contact" }]
    keys: ["where is promes", "where are you", "where is your office", "your office", "your address", "office address", "office location"]
    hints: ["address", "location", "office", "located", "map"]
  - id: phone
    q: "Promes phone number and email"
    a: "The website does not have a phone number, email or social channels yet. You can send the Promes team a message through the contact form."
    links: [{ label: "Send a message", path: "/contact" }]
    keys: ["your phone", "your email", "your number", "call you"]
    hints: ["phone", "phone number", "telephone"]
  - id: price
    q: "How much does it cost?"
    a: "The website does not have pricing. Send the Promes team your project details through the contact form."
    links: [{ label: "Ask about pricing", path: "/contact" }]
    keys: ["your pricing", "your prices", "how much do you charge", "quotation", "project cost", "dify price", "dify pricing", "dify cost", "dify free", "chatbot cost", "chatbot price", "training cost"]
    hints: ["price", "pricing", "cost", "how much", "budget", "fee", "fees", "quote", "expensive", "free"]
  - id: duration
    q: "How long does a project take?"
    a: "The website does not have project timelines. The Promes team can help estimate once they know what the agency needs."
    links: [{ label: "Request a consultation", path: "/contact?topic=solution" }]
    keys: ["how long project", "project timeline", "project duration"]
    hints: ["how long", "timeline", "duration", "how many months"]
  - id: leadership
    q: "Promes leadership"
    a: "The website does not have leadership details yet. They will appear on the About page when ready."
    links: [{ label: "About us", path: "/about#leadership" }]
    keys: ["promes ceo", "who runs promes", "who owns promes", "who founded promes", "your ceo", "management team", "leadership team"]
    hints: ["leadership", "executives", "founder", "owner", "management"]
  - id: history
    q: "Promes history and mission"
    a: "The website does not have the company's history and mission yet. They will appear on the About page when ready."
    links: [{ label: "About us", path: "/about" }]
    keys: ["company history", "promes history", "your history", "your mission", "your vision", "when was promes founded", "how many employees"]
    hints: ["history", "mission", "vision", "founded"]
  - id: partners
    q: "Promes partners"
    a: "The technology partner shown on the website is Dify."
    links: [{ label: "Technology partners", path: "/about#partners" }]
    keys: ["your partners", "technology partners"]
    hints: ["partners", "partnership"]
  - id: privacy
    q: "Privacy and cookie policies"
    a: "The policy pages explain how the website uses data and cookies. You can change your choice under “Cookie settings” at the bottom of the site."
    links:
      - { label: "Privacy policy", path: "/privacy-policy" }
      - { label: "Cookie policy", path: "/cookie-policy" }
    keys: ["privacy policy", "cookie policy", "cookie settings"]
    hints: ["cookies", "policy"]

  # ---------- Small talk ----------
  - id: bot
    q: "Who am I talking to?"
    a: "This is an automatic reply service that answers from the content of the Promes website. It is not a person and not connected to an AI. To talk to the team, send a message through the contact form."
    links: [{ label: "Contact us", path: "/contact" }]
    keys: ["who are you", "are you a bot", "are you a robot", "are you human", "are you ai", "are you an ai", "what can i ask", "your name"]
  - id: hello
    q: "Hello"
    a: "Hello. Ask anything about Promes, such as our solutions, Dify, services or how to get in touch."
    keys: []
    hints: ["good morning", "good afternoon", "good evening"]
  - id: thanks
    q: "Thank you"
    a: "You're welcome. If there is anything else you would like to know, just type it."
    keys: []
    hints: ["okay", "great"]
---
