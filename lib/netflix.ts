import { NetflixEmail } from "@/types/netflix-email";
import imaps from "imap-simple";
import { simpleParser } from "mailparser";

interface ImapPart {
  which: string;
  body: string;
}

interface ImapMessage {
  parts: ImapPart[];
}

const imapConfig = {
  imap: {
    user: process.env.GMAIL_USER!,
    password: process.env.GMAIL_APP_PASSWORD!,
    host: "imap.gmail.com",
    port: 993,
    tls: true,
    tlsOptions: {
      rejectUnauthorized: false,
    },
    authTimeout: 10000,
  },
};

export async function getEmails(page: number, limit: number = 10) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    throw new Error("GMAIL_USER or GMAIL_APP_PASSWORD environment variables are not set.");
  }

  const connection = await imaps.connect(imapConfig);
  try {
    await connection.openBox("INBOX");

    const searchCriteria = [["FROM", "info@account.netflix.com"]];
    
    // Access raw node-imap search to fetch only the list of UIDs (extremely fast)
    const rawImap = connection.imap;
    const uids: number[] = await new Promise((resolve, reject) => {
      rawImap.search(searchCriteria, (err, results) => {
        if (err) reject(err);
        else resolve(results);
      });
    });

    if (!uids || uids.length === 0) {
      return {
        emails: [],
        totalItems: 0,
        totalPages: 0,
        currentPage: page,
      };
    }

    // Sort UIDs in descending order (newest first)
    uids.sort((a, b) => b - a);

    const totalItems = uids.length;
    const totalPages = Math.ceil(totalItems / limit);
    const currentPage = Math.min(Math.max(1, page), totalPages || 1);
    
    const startIndex = (currentPage - 1) * limit;
    const paginatedUids = uids.slice(startIndex, startIndex + limit);

    if (paginatedUids.length === 0) {
      return {
        emails: [],
        totalItems,
        totalPages,
        currentPage,
      };
    }

    // Fetch details ONLY for the current page UIDs
    const fetchOptions = {
      bodies: [""],
      struct: true,
      markSeen: false,
    };

    // Safely query the exact paginated UIDs by temporarily mocking the raw search callback
    const originalSearch = connection.imap.search;
    connection.imap.search = (criteria: unknown[], cb: (error: Error, uids: number[]) => void) => {
      cb(null as unknown as Error, paginatedUids);
    };

    let messages: ImapMessage[] = [];
    try {
      messages = (await connection.search([], fetchOptions)) as ImapMessage[];
    } finally {
      connection.imap.search = originalSearch;
    }

    const emails: NetflixEmail[] = [];

    for (const message of messages) {
      const fullMessage = message.parts.find((part) => part.which === "");
      if (!fullMessage) continue;

      const parsed = await simpleParser(fullMessage.body);

      emails.push({
        subject: parsed.subject,
        from: parsed.from?.text,
        date: parsed.date ? parsed.date.toISOString() : undefined,
        text: parsed.text,
        html: typeof parsed.html === "string" ? parsed.html : false,
      });
    }

    // Sort the paginated emails by date descending (newest first)
    emails.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    return {
      emails,
      totalItems,
      totalPages,
      currentPage,
    };
  } finally {
    connection.end();
  }
}
