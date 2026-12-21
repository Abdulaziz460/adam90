import { Hono } from "hono";
import { createRequestHandler } from "react-router";

type Env = {
	SUPABASE_URL?: string;
	SUPABASE_SERVICE_ROLE_KEY?: string;
	HUBSPOT_PRIVATE_APP_TOKEN?: string;
	GOOGLE_SHEETS_WEBHOOK_URL?: string;
	RESEND_API_KEY?: string;
	LEAD_NOTIFICATION_EMAIL?: string;
	VALUE_FROM_CLOUDFLARE?: string;
};

type LeadPayload = {
	leadType?: string;
	name?: string;
	email?: string;
	phone?: string;
	market?: string;
	budget?: string;
	propertyType?: string;
	timeline?: string;
	message?: string;
};

const app = new Hono<{ Bindings: Env }>();

const sampleListings = [
	{
		id: "dubai-marina-sky-villa",
		title: "Dubai Marina Sky Villa",
		market: "Dubai",
		price: "$2.8M",
		beds: 4,
		baths: 5,
		size: "4,250 sq ft",
		property_type: "Penthouse",
		description:
			"A high-floor waterfront residence with private lift access, skyline views, and resort amenities.",
		image_url:
			"https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
		featured: true,
	},
	{
		id: "new-york-townhouse",
		title: "Upper East Side Townhouse",
		market: "New York",
		price: "$6.4M",
		beds: 5,
		baths: 4,
		size: "5,100 sq ft",
		property_type: "Townhouse",
		description:
			"Classic Manhattan character with modern interiors, garden terrace, and private entertaining floors.",
		image_url:
			"https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=1200&q=80",
		featured: true,
	},
	{
		id: "riyadh-family-estate",
		title: "Riyadh Family Estate",
		market: "Riyadh",
		price: "$1.9M",
		beds: 6,
		baths: 7,
		size: "8,000 sq ft",
		property_type: "Villa",
		description:
			"A private gated villa designed for family living, staff quarters, and indoor-outdoor entertaining.",
		image_url:
			"https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1200&q=80",
		featured: true,
	},
];

function clean(value: unknown) {
	return typeof value === "string" ? value.trim().slice(0, 2000) : "";
}

function firstName(name: string) {
	return name.split(" ").filter(Boolean)[0] || name;
}

function lastName(name: string) {
	const parts = name.split(" ").filter(Boolean);
	return parts.length > 1 ? parts.slice(1).join(" ") : "";
}

function requiredEnv(env: Env, key: keyof Env) {
	const value = env[key];
	return typeof value === "string" && value.length > 0 ? value : null;
}

async function supabaseRequest(env: Env, path: string, init?: RequestInit) {
	const url = requiredEnv(env, "SUPABASE_URL");
	const key = requiredEnv(env, "SUPABASE_SERVICE_ROLE_KEY");

	if (!url || !key) {
		return null;
	}

	return fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
		...init,
		headers: {
			apikey: key,
			Authorization: `Bearer ${key}`,
			"Content-Type": "application/json",
			Prefer: "return=representation",
			...(init?.headers ?? {}),
		},
	});
}

async function createHubSpotContact(env: Env, lead: Required<LeadPayload>) {
	const token = requiredEnv(env, "HUBSPOT_PRIVATE_APP_TOKEN");
	if (!token) return;

	await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			properties: {
				email: lead.email,
				firstname: firstName(lead.name),
				lastname: lastName(lead.name),
				phone: lead.phone,
				lifecyclestage: "lead",
			},
		}),
	});
}

async function appendLeadToSheet(env: Env, lead: Required<LeadPayload>) {
	const webhookUrl = requiredEnv(env, "GOOGLE_SHEETS_WEBHOOK_URL");
	if (!webhookUrl) return;

	await fetch(webhookUrl, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			createdAt: new Date().toISOString(),
			...lead,
		}),
	});
}

async function sendLeadEmail(env: Env, lead: Required<LeadPayload>) {
	const resendKey = requiredEnv(env, "RESEND_API_KEY");
	if (!resendKey) return;

	const to = env.LEAD_NOTIFICATION_EMAIL || "ibrahimabdulazeez490@gmail.com";
	const subject = `New ${lead.leadType} lead: ${lead.name} in ${lead.market}`;
	const text = [
		`New RealKing90 ${lead.leadType} lead`,
		`Name: ${lead.name}`,
		`Email: ${lead.email}`,
		`Phone: ${lead.phone || "Not provided"}`,
		`Market: ${lead.market}`,
		`Budget / Target: ${lead.budget || "Not provided"}`,
		`Property Type: ${lead.propertyType || "Not provided"}`,
		`Timeline: ${lead.timeline || "Not provided"}`,
		`Message: ${lead.message || "Not provided"}`,
	].join("\n");

	await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${resendKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify({
			from: "RealKing90 <leads@realking90.com>",
			to,
			subject,
			text,
		}),
	});
}

app.get("/api/listings", async (c) => {
	try {
		const response = await supabaseRequest(
			c.env,
			"listings?select=*&is_active=eq.true&order=featured.desc,created_at.desc",
			{ method: "GET" },
		);

		if (!response) {
			return c.json({ listings: sampleListings, source: "sample" });
		}

		if (!response.ok) {
			return c.json({ listings: sampleListings, source: "sample" });
		}

		const listings = await response.json();
		return c.json({ listings, source: "supabase" });
	} catch {
		return c.json({ listings: sampleListings, source: "sample" });
	}
});

app.post("/api/leads", async (c) => {
	try {
		const body = (await c.req.json()) as LeadPayload;
		const lead = {
			leadType: clean(body.leadType) || "buyer",
			name: clean(body.name),
			email: clean(body.email).toLowerCase(),
			phone: clean(body.phone),
			market: clean(body.market),
			budget: clean(body.budget),
			propertyType: clean(body.propertyType),
			timeline: clean(body.timeline),
			message: clean(body.message),
		};

		if (!lead.name || !lead.email || !lead.market) {
			return c.json(
				{ error: "Name, email, and market are required." },
				400,
			);
		}

		const supabaseInsert = await supabaseRequest(c.env, "leads", {
			method: "POST",
			body: JSON.stringify({
				lead_type: lead.leadType,
				name: lead.name,
				email: lead.email,
				phone: lead.phone,
				market: lead.market,
				budget: lead.budget,
				property_type: lead.propertyType,
				timeline: lead.timeline,
				message: lead.message,
				source: "realking90.com",
				status: "new",
			}),
		});

		await Promise.allSettled([
			createHubSpotContact(c.env, lead),
			appendLeadToSheet(c.env, lead),
			sendLeadEmail(c.env, lead),
		]);

		if (supabaseInsert && !supabaseInsert.ok) {
			return c.json({ ok: true, warning: "Lead routed, but Supabase insert needs configuration review." });
		}

		return c.json({ ok: true });
	} catch {
		return c.json({ error: "We could not submit the lead. Please try again." }, 500);
	}
});

app.get("*", (c) => {
	const requestHandler = createRequestHandler(
		() => import("virtual:react-router/server-build"),
		import.meta.env.MODE,
	);

	return requestHandler(c.req.raw, {
		cloudflare: { env: c.env, ctx: c.executionCtx },
	});
});

export default app;
