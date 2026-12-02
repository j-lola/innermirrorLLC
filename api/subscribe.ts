// Vercel serverless function: POST /api/subscribe
// Adds a Free Baseline Check sign-up to your email tool.
// Works with MailerLite OR Kit (ConvertKit) — set the env vars for the one you use in Vercel.
//
// MailerLite: MAILERLITE_API_KEY, MAILERLITE_GROUP_ID
// Kit:        KIT_API_KEY, KIT_FORM_ID

type Body = { firstName?: string; email?: string; website?: string };

const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

async function addToMailerLite(email: string, firstName: string) {
  const res = await fetch("https://connect.mailerlite.com/api/subscribers", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      authorization: `Bearer ${process.env.MAILERLITE_API_KEY}`,
    },
    body: JSON.stringify({
      email,
      fields: { name: firstName },
      groups: process.env.MAILERLITE_GROUP_ID ? [process.env.MAILERLITE_GROUP_ID] : [],
    }),
  });
  if (!res.ok) throw new Error(`MailerLite ${res.status}: ${await res.text()}`);
}

async function addToKit(email: string, firstName: string) {
  const headers = { "content-type": "application/json", "X-Kit-Api-Key": process.env.KIT_API_KEY ?? "" };
  const create = await fetch("https://api.kit.com/v4/subscribers", {
    method: "POST",
    headers,
    body: JSON.stringify({ email_address: email, first_name: firstName }),
  });
  if (!create.ok) throw new Error(`Kit subscriber ${create.status}: ${await create.text()}`);

  const addToForm = await fetch(`https://api.kit.com/v4/forms/${process.env.KIT_FORM_ID}/subscribers`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email_address: email }),
  });
  if (!addToForm.ok) throw new Error(`Kit form ${addToForm.status}: ${await addToForm.text()}`);
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Invalid request." });
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (body.website) return json(200, { ok: true });

  const email = (body.email ?? "").trim().toLowerCase();
  const firstName = (body.firstName ?? "").trim().slice(0, 80);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(400, { error: "Please enter a valid email address." });
  }

  try {
    if (process.env.MAILERLITE_API_KEY) {
      await addToMailerLite(email, firstName);
    } else if (process.env.KIT_API_KEY && process.env.KIT_FORM_ID) {
      await addToKit(email, firstName);
    } else {
      console.error("No email tool configured: set MAILERLITE_* or KIT_* env vars in Vercel.");
      return json(500, { error: "Sign-ups aren't switched on yet. Please email info@theinnermirrorcoaching.com." });
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error(err);
    return json(502, { error: "Something went wrong. Please try again in a moment." });
  }
}
