import { useEffect, useMemo, useState } from "react";
import type { Route } from "./+types/home";

type Listing = {
	id: string;
	title: string;
	market: string;
	price: string;
	beds: number;
	baths: number;
	size: string;
	property_type: string;
	description: string;
	image_url: string;
	featured?: boolean;
};

const markets = [
	"Dubai",
	"New York",
	"Jeddah",
	"Riyadh",
	"Madrid",
	"Catalonia",
	"Beijing",
	"Munich",
];

const stats = [
	["8", "global markets"],
	["24h", "lead response target"],
	["Buy + Sell", "concierge support"],
];

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "RealKing90 | Global Real Estate Leads & Listings" },
		{
			name: "description",
			content:
				"Browse premium real estate listings and submit buyer or seller leads across Dubai, New York, Jeddah, Riyadh, Madrid, Catalonia, Beijing, and Munich.",
		},
	];
}

export default function Home() {
	const [listings, setListings] = useState<Listing[]>([]);
	const [activeMarket, setActiveMarket] = useState("All");
	const [leadType, setLeadType] = useState("buyer");
	const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
	const [statusMessage, setStatusMessage] = useState("");

	useEffect(() => {
		fetch("/api/listings")
			.then((response) => response.json())
			.then((data) => setListings(data.listings ?? []))
			.catch(() => setListings([]));
	}, []);

	const filteredListings = useMemo(() => {
		if (activeMarket === "All") return listings;
		return listings.filter((listing) => listing.market === activeMarket);
	}, [activeMarket, listings]);

	async function submitLead(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setStatus("submitting");
		setStatusMessage("");

		const form = event.currentTarget;
		const formData = new FormData(form);
		const payload = Object.fromEntries(formData.entries());

		try {
			const response = await fetch("/api/leads", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			const result = await response.json().catch(() => ({}));

			if (!response.ok) {
				throw new Error(result.error || "Lead submission failed");
			}

			setStatus("success");
			setStatusMessage(
				"Thanks — your RealKing90 request was received. Our team will follow up shortly.",
			);
			form.reset();
			setLeadType("buyer");
		} catch (error) {
			setStatus("error");
			setStatusMessage(
				error instanceof Error
					? error.message
					: "Something went wrong. Please try again.",
			);
		}
	}

	return (
		<main className="min-h-screen bg-[#f7f3ec] text-[#17120b]">
			<header className="sticky top-0 z-30 border-b border-black/10 bg-[#f7f3ec]/90 backdrop-blur">
				<nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
					<a href="#top" className="text-xl font-black tracking-tight">
						RealKing90
					</a>
					<div className="hidden items-center gap-8 text-sm font-semibold text-black/70 md:flex">
						<a href="#listings">Listings</a>
						<a href="#markets">Markets</a>
						<a href="#lead-form">Buy</a>
						<a href="#lead-form">Sell</a>
					</div>
					<a
						href="#lead-form"
						className="rounded-full bg-black px-5 py-2 text-sm font-bold text-white transition hover:bg-[#b8860b]"
					>
						Get matched
					</a>
				</nav>
			</header>

			<section id="top" className="relative overflow-hidden">
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(184,134,11,0.25),_transparent_34rem)]" />
				<div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
					<div className="flex flex-col justify-center">
						<p className="mb-5 w-fit rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-bold text-[#8a6508] shadow-sm">
							Global homes. Serious buyers. Ready sellers.
						</p>
						<h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.05em] sm:text-6xl lg:text-7xl">
							Buy or sell premium real estate across the world’s power markets.
						</h1>
						<p className="mt-7 max-w-2xl text-lg leading-8 text-black/68">
							RealKing90 connects qualified buyers and motivated sellers across Dubai, New York, Jeddah, Riyadh, Madrid, Catalonia, Beijing, and Munich.
						</p>
						<div className="mt-9 flex flex-wrap gap-4">
							<a
								href="#listings"
								className="rounded-full bg-[#b8860b] px-7 py-3 font-bold text-white shadow-xl shadow-[#b8860b]/25 transition hover:-translate-y-0.5"
							>
								Browse listings
							</a>
							<a
								href="#lead-form"
								className="rounded-full border border-black/15 bg-white px-7 py-3 font-bold text-black transition hover:-translate-y-0.5"
							>
								Submit a lead
							</a>
						</div>
						<div className="mt-12 grid max-w-2xl grid-cols-3 gap-4">
							{stats.map(([value, label]) => (
								<div key={label} className="rounded-3xl border border-black/10 bg-white/70 p-5 shadow-sm">
									<div className="text-2xl font-black">{value}</div>
									<div className="mt-1 text-sm font-semibold text-black/55">{label}</div>
								</div>
							))}
						</div>
					</div>

					<div className="relative min-h-[540px] rounded-[2.5rem] bg-black p-3 shadow-2xl">
						<img
							src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80"
							alt="Luxury modern home"
							className="h-full min-h-[520px] w-full rounded-[2rem] object-cover opacity-90"
						/>
						<div className="absolute bottom-8 left-8 right-8 rounded-3xl bg-white/92 p-6 shadow-xl backdrop-blur">
							<p className="text-sm font-black uppercase tracking-[0.25em] text-[#b8860b]">Featured match</p>
							<h2 className="mt-2 text-2xl font-black">Waterfront villas, penthouses, and family estates</h2>
							<p className="mt-2 text-sm leading-6 text-black/65">
								A premium-first experience for buyers and sellers who want fast, clean introductions.
							</p>
						</div>
					</div>
				</div>
			</section>

			<section id="markets" className="mx-auto max-w-7xl px-6 py-10">
				<div className="rounded-[2rem] border border-black/10 bg-black p-6 text-white shadow-xl">
					<p className="text-sm font-black uppercase tracking-[0.25em] text-[#f6d27a]">Markets</p>
					<div className="mt-5 flex flex-wrap gap-3">
						{markets.map((market) => (
							<span key={market} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold">
								{market}
							</span>
						))}
					</div>
				</div>
			</section>

			<section id="listings" className="mx-auto max-w-7xl px-6 py-16">
				<div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
					<div>
						<p className="font-black uppercase tracking-[0.25em] text-[#8a6508]">Listings</p>
						<h2 className="mt-3 text-4xl font-black tracking-tight md:text-5xl">Explore featured opportunities</h2>
					</div>
					<div className="flex max-w-full gap-2 overflow-x-auto pb-2">
						{["All", ...markets].map((market) => (
							<button
								key={market}
								onClick={() => setActiveMarket(market)}
								className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold transition ${
									activeMarket === market
										? "bg-black text-white"
										: "border border-black/10 bg-white text-black/65 hover:text-black"
								}`}
							>
								{market}
							</button>
						))}
					</div>
				</div>

				<div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{filteredListings.map((listing) => (
						<article key={listing.id} className="overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
							<img src={listing.image_url} alt={listing.title} className="h-64 w-full object-cover" />
							<div className="p-6">
								<div className="flex items-start justify-between gap-4">
									<div>
										<p className="text-sm font-black text-[#8a6508]">{listing.market}</p>
										<h3 className="mt-1 text-2xl font-black">{listing.title}</h3>
									</div>
									<p className="rounded-full bg-[#f7f3ec] px-3 py-1 text-sm font-black">{listing.price}</p>
								</div>
								<p className="mt-4 text-sm leading-6 text-black/62">{listing.description}</p>
								<div className="mt-5 grid grid-cols-4 gap-2 text-center text-sm font-bold text-black/65">
									<span className="rounded-2xl bg-[#f7f3ec] px-3 py-2">{listing.beds} bd</span>
									<span className="rounded-2xl bg-[#f7f3ec] px-3 py-2">{listing.baths} ba</span>
									<span className="col-span-2 rounded-2xl bg-[#f7f3ec] px-3 py-2">{listing.size}</span>
								</div>
								<a href="#lead-form" className="mt-6 block rounded-full bg-black px-5 py-3 text-center text-sm font-black text-white transition hover:bg-[#b8860b]">
									Ask about this property
								</a>
							</div>
						</article>
					))}
				</div>
			</section>

			<section id="lead-form" className="mx-auto grid max-w-7xl gap-8 px-6 py-16 lg:grid-cols-[0.85fr_1.15fr]">
				<div className="rounded-[2rem] bg-black p-8 text-white lg:p-10">
					<p className="font-black uppercase tracking-[0.25em] text-[#f6d27a]">Start here</p>
					<h2 className="mt-4 text-4xl font-black tracking-tight">Tell RealKing90 what you want to buy or sell.</h2>
					<p className="mt-5 text-white/65">
						Your request is routed to the RealKing90 team, HubSpot, Google Sheets, and the lead inbox for fast follow-up.
					</p>
					<div className="mt-8 space-y-4 text-sm text-white/75">
						<p>✓ Buyer and seller forms</p>
						<p>✓ Supabase lead storage</p>
						<p>✓ Global market routing</p>
					</div>
				</div>

				<form onSubmit={submitLead} className="rounded-[2rem] border border-black/10 bg-white p-6 shadow-xl lg:p-8">
					<div className="mb-6 grid grid-cols-2 gap-3 rounded-full bg-[#f7f3ec] p-2">
						{["buyer", "seller"].map((type) => (
							<button
								key={type}
								type="button"
								onClick={() => setLeadType(type)}
								className={`rounded-full px-5 py-3 font-black capitalize transition ${
									leadType === type ? "bg-black text-white" : "text-black/55"
								}`}
							>
								{type}
							</button>
						))}
					</div>

					<input type="hidden" name="leadType" value={leadType} />
					<div className="grid gap-4 md:grid-cols-2">
						<label className="field-label">
							Full name
							<input className="field-input" name="name" required placeholder="Your name" />
						</label>
						<label className="field-label">
							Email
							<input className="field-input" name="email" type="email" required placeholder="you@example.com" />
						</label>
						<label className="field-label">
							Phone
							<input className="field-input" name="phone" placeholder="WhatsApp or phone" />
						</label>
						<label className="field-label">
							Market
							<select className="field-input" name="market" required defaultValue="">
								<option value="" disabled>Select a market</option>
								{markets.map((market) => <option key={market}>{market}</option>)}
							</select>
						</label>
						<label className="field-label">
							{leadType === "buyer" ? "Budget" : "Target sale price"}
							<input className="field-input" name="budget" placeholder={leadType === "buyer" ? "$1M - $3M" : "Expected price"} />
						</label>
						<label className="field-label">
							Property type
							<input className="field-input" name="propertyType" placeholder="Villa, apartment, townhouse..." />
						</label>
						<label className="field-label md:col-span-2">
							Timeline
							<input className="field-input" name="timeline" placeholder="Immediately, 30 days, 3-6 months..." />
						</label>
						<label className="field-label md:col-span-2">
							Message
							<textarea className="field-input min-h-32 resize-y" name="message" placeholder="Tell us what would make this a perfect match." />
						</label>
					</div>

					<button
						type="submit"
						disabled={status === "submitting"}
						className="mt-6 w-full rounded-full bg-[#b8860b] px-7 py-4 font-black text-white shadow-xl shadow-[#b8860b]/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{status === "submitting" ? "Sending..." : `Submit ${leadType} lead`}
					</button>

					{statusMessage && (
						<p className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${status === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
							{statusMessage}
						</p>
					)}
				</form>
			</section>

			<footer className="border-t border-black/10 px-6 py-10 text-center text-sm font-semibold text-black/55">
				RealKing90 · realking90.com · Dubai · New York · Jeddah · Riyadh · Madrid · Catalonia · Beijing · Munich
			</footer>
		</main>
	);
}
