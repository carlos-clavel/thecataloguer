import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleUserRound,
  Heart,
  Menu,
  Minus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { demoProducts, formatPrice } from "./data";
import { supabase } from "./lib/supabase";
import type { Notice, Product } from "./types";

type Route =
  | "home"
  | "catalog"
  | "product"
  | "sell"
  | "account"
  | "cart"
  | "checkout"
  | "auth"
  | "about";

const routeFromHash = (): { route: Route; id?: string } => {
  const [route = "home", id] = window.location.hash.replace("#/", "").split("/");
  const allowed: Route[] = [
    "home",
    "catalog",
    "product",
    "sell",
    "account",
    "cart",
    "checkout",
    "auth",
    "about",
  ];
  return { route: allowed.includes(route as Route) ? (route as Route) : "home", id };
};

function AppButton({
  children,
  onClick,
  variant = "dark",
  className = "",
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "dark" | "light" | "ghost" | "outline";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const variants = {
    dark: "bg-black text-white border-black hover:bg-neutral-800",
    light: "bg-white text-black border-white hover:bg-neutral-100",
    ghost: "border-transparent bg-transparent text-black hover:bg-neutral-100",
    outline: "border-black bg-white text-black hover:bg-black hover:text-white",
  };
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 border px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${variants[variant]} ${className}`}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="grid gap-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em]">{label}</span>
      <input
        className="h-12 border-b border-neutral-400 bg-transparent px-0 text-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-black"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        type={type}
        value={value}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="grid gap-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em]">{label}</span>
      <span className="relative">
        <select
          className="h-12 w-full appearance-none border-b border-neutral-400 bg-transparent pr-8 text-sm outline-none focus:border-black"
          onChange={(event) => onChange(event.target.value)}
          value={value}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-4 size-4" />
      </span>
    </label>
  );
}

function NavLink({
  to,
  children,
  className = "",
  onNavigate,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <a className={className} href={`#/${to}`} onClick={onNavigate}>
      {children}
    </a>
  );
}

function Header({ cartCount, user }: { cartCount: number; user: User | null }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="flex h-8 items-center justify-center border-b border-neutral-200 bg-black px-4 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-white">
        Circular fashion, catalogued with care — Portugal & EU
      </div>
      <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center px-5 lg:px-10">
        <button
          aria-label="Open menu"
          className="justify-self-start lg:hidden"
          onClick={() => setOpen(!open)}
          type="button"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
        <nav className="hidden gap-7 text-xs uppercase tracking-[0.14em] lg:flex">
          <NavLink className="nav-link" to="catalog">
            Discover
          </NavLink>
          <NavLink className="nav-link" to="sell">
            Sell
          </NavLink>
          <NavLink className="nav-link" to="about">
            Journal
          </NavLink>
        </nav>
        <NavLink
          className="brand justify-self-center text-center text-lg tracking-[0.28em] sm:text-xl"
          to="home"
        >
          THE CATALOGUER
        </NavLink>
        <div className="flex items-center justify-self-end gap-4">
          <NavLink aria-label="Search" className="hidden sm:block" to="catalog">
            <Search className="size-5 stroke-[1.4]" />
          </NavLink>
          <NavLink aria-label="Account" to={user ? "account" : "auth"}>
            <CircleUserRound className="size-5 stroke-[1.4]" />
          </NavLink>
          <NavLink
            aria-label={`Shopping bag with ${cartCount} items`}
            className="relative"
            to="cart"
          >
            <ShoppingBag className="size-5 stroke-[1.4]" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid size-4 place-items-center rounded-full bg-black font-mono text-[8px] text-white">
                {cartCount}
              </span>
            )}
          </NavLink>
        </div>
      </div>
      {open && (
        <nav className="grid border-t border-neutral-200 bg-white p-5 text-sm uppercase tracking-[0.14em] lg:hidden">
          {["catalog", "sell", user ? "account" : "auth", "about"].map((item) => (
            <NavLink
              className="border-b border-neutral-200 py-4"
              key={item}
              onNavigate={() => setOpen(false)}
              to={item}
            >
              {item === "catalog" ? "Discover" : item}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-24 bg-black px-6 py-16 text-white lg:px-10">
      <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="brand text-2xl tracking-[0.25em]">THE CATALOGUER</p>
          <p className="mt-5 max-w-sm text-sm leading-6 text-neutral-400">
            A living archive of pre-owned fashion, extending the story of every piece.
          </p>
        </div>
        {[
          ["Discover", "New arrivals", "Selected pieces", "Categories"],
          ["Services", "How to buy", "How to sell", "Shipping & returns"],
          ["Information", "About", "FAQ", "Privacy & terms"],
        ].map(([title, ...items]) => (
          <div key={title}>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
              {title}
            </p>
            <div className="mt-5 grid gap-3 text-xs">
              {items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-16 flex flex-col gap-3 border-t border-neutral-800 pt-6 font-mono text-[9px] uppercase tracking-[0.15em] text-neutral-500 sm:flex-row sm:justify-between">
        <span>© 2026 The Cataloguer</span>
        <span>Designed for a longer fashion cycle</span>
      </div>
    </footer>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group">
      <NavLink
        className="relative block overflow-hidden bg-neutral-100"
        to={`product/${product.id}`}
      >
        <img
          alt={`${product.brand} ${product.name}`}
          className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          src={product.image}
        />
        {product.isNew && (
          <span className="absolute left-3 top-3 bg-white px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em]">
            New
          </span>
        )}
        <button
          aria-label="Save item"
          className="absolute right-3 top-3 grid size-9 place-items-center bg-white/90 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={(event) => event.preventDefault()}
          type="button"
        >
          <Heart className="size-4 stroke-[1.4]" />
        </button>
      </NavLink>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-neutral-500">
            {product.brand}
          </p>
          <h3 className="mt-1 text-sm font-medium">{product.name}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-neutral-500">
            {product.size} · {product.condition}
          </p>
        </div>
        <p className="font-mono text-xs">{formatPrice(product.price)}</p>
      </div>
    </article>
  );
}

function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6 border-b border-neutral-300 pb-5">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
          {eyebrow}
        </p>
        <h2 className="display mt-2 text-3xl uppercase tracking-[-0.02em] sm:text-5xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function HomePage({ products }: { products: Product[] }) {
  return (
    <main>
      <section className="grid min-h-[calc(100vh-7rem)] lg:grid-cols-[0.9fr_1.1fr]">
        <div className="flex flex-col justify-between px-6 py-12 lg:px-10 lg:py-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em]">
            Issue 001 — The new archive
          </p>
          <div className="my-16 max-w-2xl">
            <h1 className="display text-[14vw] uppercase leading-[0.78] tracking-[-0.06em] lg:text-[7.4vw]">
              Worn
              <br />
              Forward.
            </h1>
            <p className="mt-10 max-w-md text-sm leading-7">
              Curated pre-owned pieces, documented with precision and chosen for what they can
              become next.
            </p>
            <NavLink
              className="mt-8 inline-flex items-center gap-3 border-b border-black pb-2 font-mono text-[10px] uppercase tracking-[0.18em]"
              to="catalog"
            >
              Explore the catalogue <ArrowRight className="size-4" />
            </NavLink>
          </div>
          <p className="max-w-xs font-mono text-[9px] uppercase leading-5 tracking-[0.14em] text-neutral-500">
            Every piece is unique. Once acquired, it leaves the archive.
          </p>
        </div>
        <div className="relative min-h-[70vh] overflow-hidden bg-neutral-100">
          <img
            alt="Editorial model wearing a sculptural black outfit"
            className="absolute inset-0 size-full object-cover object-center grayscale"
            src="/images/hero.jpg"
          />
          <div className="absolute bottom-5 left-5 bg-white px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em]">
            Archive study / 01
          </div>
        </div>
      </section>

      <section className="px-6 py-24 lg:px-10">
        <SectionTitle
          action={
            <NavLink
              className="hidden border-b border-black pb-1 font-mono text-[10px] uppercase tracking-[0.14em] sm:block"
              to="catalog"
            >
              View all
            </NavLink>
          }
          eyebrow="Recently catalogued"
          title="New arrivals"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="grid bg-neutral-100 lg:grid-cols-2">
        <div className="min-h-[65vh] overflow-hidden">
          <img
            alt="Selected tailored garment"
            className="size-full object-cover grayscale"
            src="/images/blazer.jpg"
          />
        </div>
        <div className="flex items-center px-6 py-20 lg:px-20">
          <div className="max-w-lg">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]">
              The selection / 06 pieces
            </p>
            <h2 className="display mt-6 text-5xl uppercase leading-[0.95] sm:text-7xl">
              Modern tailoring, already lived in.
            </h2>
            <p className="mt-8 text-sm leading-7 text-neutral-600">
              A focused edit of sharp silhouettes and considered materials. Chosen because good
              design should stay in circulation.
            </p>
            <AppButton className="mt-9" onClick={() => (window.location.hash = "#/catalog")}>
              Discover the edit
            </AppButton>
          </div>
        </div>
      </section>

      <section className="px-6 py-24 lg:px-10">
        <SectionTitle eyebrow="Browse by department" title="The index" />
        <div className="grid border-t border-neutral-300 sm:grid-cols-2 lg:grid-cols-4">
          {["Outerwear", "Tailoring", "Accessories", "Footwear"].map((category, index) => (
            <NavLink
              className="group flex min-h-40 flex-col justify-between border-b border-r border-neutral-300 p-5 transition-colors hover:bg-black hover:text-white"
              key={category}
              to="catalog"
            >
              <span className="font-mono text-[10px]">0{index + 1}</span>
              <span className="display text-3xl uppercase">{category}</span>
            </NavLink>
          ))}
        </div>
      </section>

      <section className="border-y border-neutral-300 px-6 py-24 text-center lg:px-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Our circular principle</p>
        <p className="display mx-auto mt-8 max-w-5xl text-4xl uppercase leading-[1.05] sm:text-6xl">
          The most sustainable piece is the one that already exists.
        </p>
        <NavLink
          className="mt-9 inline-flex border-b border-black pb-2 font-mono text-[10px] uppercase tracking-[0.15em]"
          to="about"
        >
          Read our approach
        </NavLink>
      </section>
    </main>
  );
}

function CatalogPage({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [sort, setSort] = useState("Newest");
  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const matchQuery = `${product.name} ${product.brand} ${product.category}`
        .toLowerCase()
        .includes(query.toLowerCase());
      return matchQuery && (category === "All categories" || product.category === category);
    });
    return [...result].sort((a, b) =>
      sort === "Price low" ? a.price - b.price : sort === "Price high" ? b.price - a.price : 0,
    );
  }, [products, query, category, sort]);

  return (
    <main className="px-5 py-12 lg:px-10">
      <div className="flex flex-col justify-between gap-8 border-b border-neutral-300 pb-9 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Discover / All pieces</p>
          <h1 className="display mt-3 text-5xl uppercase sm:text-7xl">The catalogue</h1>
        </div>
        <p className="max-w-sm text-sm leading-6 text-neutral-500">
          One-of-one pieces, independently listed and individually reviewed.
        </p>
      </div>
      <div className="grid gap-8 py-7 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-36 grid gap-8">
            <label className="flex items-center gap-2 border-b border-black pb-3">
              <Search className="size-4" />
              <input
                className="w-full bg-transparent text-sm outline-none"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the catalogue"
                value={query}
              />
            </label>
            <SelectField
              label="Category"
              onChange={setCategory}
              options={[
                "All categories",
                ...Array.from(new Set(products.map((product) => product.category))),
              ]}
              value={category}
            />
            <SelectField
              label="Sort by"
              onChange={setSort}
              options={["Newest", "Price low", "Price high", "Relevance"]}
              value={sort}
            />
            {["Brand", "Size", "Price range", "Condition"].map((filter) => (
              <button
                className="flex items-center justify-between border-b border-neutral-300 pb-3 text-left text-xs uppercase tracking-[0.12em]"
                key={filter}
                type="button"
              >
                {filter}
                <ChevronDown className="size-4" />
              </button>
            ))}
          </div>
        </aside>
        <div>
          <div className="mb-7 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span>{filtered.length} pieces</span>
            <button className="flex items-center gap-2 lg:hidden" type="button">
              <SlidersHorizontal className="size-4" /> Filters
            </button>
          </div>
          {filtered.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 xl:grid-cols-3 xl:gap-x-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="grid min-h-96 place-items-center border border-neutral-300 text-center">
              <div>
                <p className="display text-3xl uppercase">No pieces found</p>
                <p className="mt-3 text-sm text-neutral-500">
                  Try changing your search or filters.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function ProductPage({
  product,
  addToCart,
  products,
}: {
  product?: Product;
  addToCart: (product: Product) => void;
  products: Product[];
}) {
  if (!product)
    return (
      <EmptyState
        title="This piece is no longer available"
        action="Return to catalogue"
        to="catalog"
      />
    );
  return (
    <main>
      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-px bg-neutral-200 sm:grid-cols-2">
          {[product.image, product.image, product.image].map((image, index) => (
            <div
              className={`bg-neutral-100 ${index === 0 ? "sm:col-span-2" : ""}`}
              key={`${image}-${index}`}
            >
              <img
                alt={`${product.name} view ${index + 1}`}
                className={`w-full object-cover ${index === 0 ? "aspect-[4/5] sm:aspect-[5/4]" : "aspect-[3/4]"} ${index > 0 ? (index === 1 ? "object-left" : "object-right") : ""}`}
                src={image}
              />
            </div>
          ))}
        </div>
        <div className="px-6 py-10 lg:sticky lg:top-28 lg:h-fit lg:px-12 lg:py-16">
          <div className="flex justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-neutral-500">
                {product.brand}
              </p>
              <h1 className="display mt-2 text-4xl uppercase">{product.name}</h1>
            </div>
            <button aria-label="Save item" type="button">
              <Heart className="size-5 stroke-[1.4]" />
            </button>
          </div>
          <p className="mt-6 font-mono text-lg">{formatPrice(product.price)}</p>
          <div className="mt-9 grid grid-cols-2 border-y border-neutral-300 py-5">
            {[
              ["Size", product.size],
              ["Condition", product.condition],
              ["Category", product.category],
              ["Reference", product.id.toUpperCase().slice(0, 12)],
            ].map(([label, value]) => (
              <div className="border-b border-neutral-200 py-4 last:border-0" key={label}>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-500">
                  {label}
                </p>
                <p className="mt-1 text-xs">{value}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm leading-7 text-neutral-600">{product.description}</p>
          <div className="mt-9 grid gap-3">
            <AppButton disabled={product.status !== "active"} onClick={() => addToCart(product)}>
              {product.status === "active" ? "Add to bag" : "Unavailable"}{" "}
              <ShoppingBag className="size-4" />
            </AppButton>
            <AppButton
              disabled={product.status !== "active"}
              onClick={() => {
                addToCart(product);
                window.location.hash = "#/checkout";
              }}
              variant="outline"
            >
              Buy now
            </AppButton>
          </div>
          <div className="mt-10 border-t border-neutral-300 pt-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-500">
              Seller
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-neutral-200 text-xs">
                {product.seller.slice(0, 1)}
              </span>
              <div>
                <p className="text-sm">{product.seller}</p>
                <p className="text-xs text-neutral-500">12 pieces sold · Verified</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section className="px-6 py-24 lg:px-10">
        <SectionTitle eyebrow="Continue browsing" title="Related pieces" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {products
            .filter((item) => item.id !== product.id)
            .slice(0, 4)
            .map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
        </div>
      </section>
    </main>
  );
}

function Progress({ current, labels }: { current: number; labels: string[] }) {
  return (
    <div className="grid grid-cols-5 border-y border-neutral-300">
      {labels.map((label, index) => (
        <div
          className={`border-r border-neutral-300 px-2 py-4 last:border-r-0 ${index <= current ? "bg-black text-white" : ""}`}
          key={label}
        >
          <p className="font-mono text-[9px]">0{index + 1}</p>
          <p className="mt-1 hidden text-[9px] uppercase tracking-[0.12em] md:block">{label}</p>
        </div>
      ))}
    </div>
  );
}

const emptyListing = {
  name: "",
  brand: "",
  category: "Outerwear",
  size: "M",
  color: "",
  condition: "Excellent",
  description: "",
  price: "",
  imageFile: null as File | null,
  imagePreview: "",
};

function SellPage({
  user,
  onPublished,
  notify,
}: {
  user: User | null;
  onPublished: (product: Product) => void;
  notify: (notice: Notice) => void;
}) {
  const [step, setStep] = useState(0);
  const [listing, setListing] = useState(emptyListing);
  const [publishing, setPublishing] = useState(false);
  const update = (key: keyof typeof listing, value: string | File | null) =>
    setListing((current) => ({ ...current, [key]: value }));
  const validSteps = [
    listing.name.length > 1 && listing.brand.length > 0,
    listing.description.length >= 20,
    Boolean(listing.imagePreview),
    Number(listing.price) > 0,
    true,
  ];

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    update("imageFile", file);
    update("imagePreview", URL.createObjectURL(file));
  };

  const publish = async () => {
    if (!validSteps.every(Boolean))
      return notify({ tone: "error", message: "Complete every required field before publishing." });
    setPublishing(true);
    let image = listing.imagePreview;
    if (user && listing.imageFile) {
      const path = `${user.id}/${crypto.randomUUID()}-${listing.imageFile.name.replaceAll(" ", "-")}`;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(path, listing.imageFile);
      if (!uploadError)
        image = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    const product: Product = {
      id: crypto.randomUUID(),
      name: listing.name,
      brand: listing.brand,
      category: listing.category,
      size: listing.size,
      condition: listing.condition,
      price: Number(listing.price),
      description: listing.description,
      image,
      seller: user?.user_metadata.full_name || "You",
      status: "active",
      isNew: true,
    };
    if (user) {
      const { data, error } = await supabase
        .from("products")
        .insert({
          seller_id: user.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          size: product.size,
          color: listing.color,
          condition: product.condition,
          description: product.description,
          price: product.price,
          image_urls: [image],
          status: "active",
        })
        .select()
        .single();
      if (!error && data) product.id = data.id;
    }
    onPublished(product);
    setListing(emptyListing);
    setPublishing(false);
    notify({ tone: "success", message: "Item published. It is now visible in Discover." });
    window.location.hash = `#/product/${product.id}`;
  };

  return (
    <main className="px-5 py-12 lg:px-10">
      <div className="grid gap-8 border-b border-neutral-300 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Sell / New listing</p>
          <h1 className="display mt-3 text-5xl uppercase sm:text-7xl">Sell your pieces.</h1>
        </div>
        <p className="max-w-sm text-sm leading-6 text-neutral-500">
          Add precise details and clear photography. Every published piece enters the catalogue
          immediately.
        </p>
      </div>
      <div className="mx-auto mt-10 max-w-5xl">
        {!user && (
          <div className="mb-8 flex flex-col justify-between gap-4 border border-neutral-300 bg-neutral-100 p-5 sm:flex-row sm:items-center">
            <p className="text-sm">
              You are previewing the listing flow. Sign in to persist and manage your piece.
            </p>
            <AppButton onClick={() => (window.location.hash = "#/auth")}>Sign in</AppButton>
          </div>
        )}
        <Progress
          current={step}
          labels={["Identification", "Details", "Photographs", "Pricing", "Review"]}
        />
        <div className="min-h-[460px] py-12">
          {step === 0 && (
            <div className="grid gap-8 sm:grid-cols-2">
              <TextField
                label="Piece name *"
                onChange={(value) => update("name", value)}
                placeholder="e.g. Tailored wool blazer"
                required
                value={listing.name}
              />
              <TextField
                label="Brand *"
                onChange={(value) => update("brand", value)}
                placeholder="Brand name"
                required
                value={listing.brand}
              />
              <SelectField
                label="Category"
                onChange={(value) => update("category", value)}
                options={["Outerwear", "Jackets", "Shirts", "Dresses", "Accessories", "Shoes"]}
                value={listing.category}
              />
              <TextField
                label="Model / reference"
                onChange={() => undefined}
                placeholder="Optional label reference"
                value=""
              />
              <div className="sm:col-span-2 border border-dashed border-neutral-400 p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
                  Identify from garment label
                </p>
                <p className="mt-2 text-xs text-neutral-500">
                  Label recognition is prepared for a future integration. Enter details manually for
                  now.
                </p>
              </div>
            </div>
          )}
          {step === 1 && (
            <div className="grid gap-8 sm:grid-cols-2">
              <SelectField
                label="Size"
                onChange={(value) => update("size", value)}
                options={["XS", "S", "M", "L", "XL", "36", "37", "38", "39", "40", "One size"]}
                value={listing.size}
              />
              <TextField
                label="Colour"
                onChange={(value) => update("color", value)}
                placeholder="Black"
                value={listing.color}
              />
              <SelectField
                label="Condition"
                onChange={(value) => update("condition", value)}
                options={["New with tags", "Excellent", "Very good", "Good"]}
                value={listing.condition}
              />
              <label className="grid gap-2 sm:col-span-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                  Description * (minimum 20 characters)
                </span>
                <textarea
                  className="min-h-36 border border-neutral-400 bg-transparent p-4 text-sm outline-none focus:border-black"
                  onChange={(event) => update("description", event.target.value)}
                  placeholder="Describe material, fit, wear and any relevant detail."
                  value={listing.description}
                />
              </label>
            </div>
          )}
          {step === 2 && (
            <div>
              <label className="grid min-h-80 cursor-pointer place-items-center border border-dashed border-neutral-400 bg-neutral-50">
                {listing.imagePreview ? (
                  <img
                    alt="Listing preview"
                    className="max-h-[420px] w-full object-contain"
                    src={listing.imagePreview}
                  />
                ) : (
                  <span className="text-center">
                    <Upload className="mx-auto size-7 stroke-[1.2]" />
                    <span className="mt-4 block text-sm">Upload your main photograph</span>
                    <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-neutral-500">
                      JPG or PNG · Max 10 MB
                    </span>
                  </span>
                )}
                <input
                  accept="image/png,image/jpeg"
                  className="sr-only"
                  onChange={chooseImage}
                  type="file"
                />
              </label>
              <p className="mt-4 text-xs text-neutral-500">
                Use a clear, well-lit image. The first image becomes the catalogue cover.
              </p>
            </div>
          )}
          {step === 3 && (
            <div className="grid items-start gap-12 lg:grid-cols-2">
              <div>
                <TextField
                  label="Listing price (€) *"
                  onChange={(value) => update("price", value.replace(/[^0-9.]/g, ""))}
                  placeholder="0"
                  type="text"
                  value={listing.price}
                />
                <p className="mt-4 text-xs leading-5 text-neutral-500">
                  Set a fair price based on condition, brand and original retail value. Platform
                  fees are not charged in this demonstration.
                </p>
              </div>
              <div className="bg-neutral-100 p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em]">Listing summary</p>
                <div className="mt-6 grid gap-4 border-t border-neutral-300 pt-4 text-sm">
                  <span className="flex justify-between">
                    <span>Public price</span>
                    <b className="font-mono">{formatPrice(Number(listing.price) || 0)}</b>
                  </span>
                  <span className="flex justify-between">
                    <span>Estimated payout</span>
                    <b className="font-mono">{formatPrice(Number(listing.price) || 0)}</b>
                  </span>
                </div>
              </div>
            </div>
          )}
          {step === 4 && (
            <div className="grid gap-10 lg:grid-cols-2">
              <div className="bg-neutral-100">
                {listing.imagePreview ? (
                  <img
                    alt="Final listing preview"
                    className="aspect-[3/4] w-full object-cover"
                    src={listing.imagePreview}
                  />
                ) : (
                  <div className="grid aspect-[3/4] place-items-center text-xs text-neutral-500">
                    Image required
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-neutral-500">
                  {listing.brand || "Brand"}
                </p>
                <h2 className="display mt-2 text-4xl uppercase">{listing.name || "Piece name"}</h2>
                <p className="mt-5 font-mono text-lg">{formatPrice(Number(listing.price) || 0)}</p>
                <div className="mt-7 grid grid-cols-2 gap-4 border-y border-neutral-300 py-5 font-mono text-[10px] uppercase">
                  <span>Size: {listing.size}</span>
                  <span>Condition: {listing.condition}</span>
                </div>
                <p className="mt-7 text-sm leading-7 text-neutral-600">
                  {listing.description || "Your description will appear here."}
                </p>
                <AppButton className="mt-8 w-full" disabled={publishing} onClick={publish}>
                  {publishing ? "Publishing…" : "Publish item"}
                </AppButton>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-between border-t border-neutral-300 pt-6">
          <AppButton
            disabled={step === 0}
            onClick={() => setStep((current) => current - 1)}
            variant="ghost"
          >
            <ArrowLeft className="size-4" /> Back
          </AppButton>
          {step < 4 && (
            <AppButton
              disabled={!validSteps[step]}
              onClick={() => setStep((current) => current + 1)}
            >
              Continue <ArrowRight className="size-4" />
            </AppButton>
          )}
        </div>
      </div>
    </main>
  );
}

function AuthPage({ notify }: { notify: (notice: Notice) => void }) {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      notify(
        error
          ? { tone: "error", message: error.message }
          : { tone: "success", message: "Password reset instructions sent." },
      );
    } else if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      notify(
        error
          ? { tone: "error", message: error.message }
          : {
              tone: "success",
              message: "Account created. Check your email if confirmation is enabled.",
            },
      );
      if (!error) window.location.hash = "#/account";
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      notify(
        error
          ? { tone: "error", message: error.message }
          : { tone: "success", message: "Welcome back." },
      );
      if (!error) window.location.hash = "#/account";
    }
    setLoading(false);
  };
  return (
    <main className="grid min-h-[calc(100vh-7rem)] lg:grid-cols-2">
      <div className="hidden bg-neutral-100 lg:block">
        <img
          alt="Editorial clothing detail"
          className="size-full object-cover grayscale"
          src="/images/dress.jpg"
        />
      </div>
      <div className="flex items-center px-6 py-16 lg:px-20">
        <form className="mx-auto w-full max-w-md" onSubmit={submit}>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Account / {mode}</p>
          <h1 className="display mt-4 text-5xl uppercase">
            {mode === "login"
              ? "Welcome back."
              : mode === "signup"
                ? "Create account."
                : "Reset password."}
          </h1>
          <p className="mt-5 text-sm leading-6 text-neutral-500">
            {mode === "reset"
              ? "We will send recovery instructions to your email."
              : "One account for discovering, buying and selling."}
          </p>
          <div className="mt-10 grid gap-7">
            {mode === "signup" && (
              <TextField label="Full name" onChange={setName} required value={name} />
            )}
            <TextField
              label="Email address"
              onChange={setEmail}
              required
              type="email"
              value={email}
            />
            {mode !== "reset" && (
              <TextField
                label="Password"
                onChange={setPassword}
                required
                type="password"
                value={password}
              />
            )}
          </div>
          <AppButton className="mt-9 w-full" disabled={loading} type="submit">
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send reset link"}
          </AppButton>
          <div className="mt-6 flex flex-wrap justify-between gap-3 text-xs">
            <button onClick={() => setMode(mode === "signup" ? "login" : "signup")} type="button">
              {mode === "signup" ? "Already have an account? Sign in" : "New here? Create account"}
            </button>
            {mode !== "reset" && (
              <button
                className="border-b border-black"
                onClick={() => setMode("reset")}
                type="button"
              >
                Forgot password?
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

function AccountPage({
  user,
  products,
  notify,
}: {
  user: User | null;
  products: Product[];
  notify: (notice: Notice) => void;
}) {
  const [tab, setTab] = useState("Overview");
  if (!user)
    return <EmptyState title="Sign in to access your account" action="Sign in" to="auth" />;
  const signOut = async () => {
    await supabase.auth.signOut();
    notify({ tone: "success", message: "You have been signed out." });
    window.location.hash = "#/home";
  };
  const tabs = [
    "Overview",
    "Personal information",
    "My purchases",
    "My sales",
    "My listings",
    "Addresses",
    "Notifications",
    "Settings",
  ];
  return (
    <main className="px-5 py-12 lg:px-10">
      <div className="flex flex-col justify-between gap-6 border-b border-neutral-300 pb-9 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Account / Private</p>
          <h1 className="display mt-3 text-5xl uppercase sm:text-7xl">Your archive.</h1>
        </div>
        <AppButton onClick={signOut} variant="outline">
          Sign out
        </AppButton>
      </div>
      <div className="grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="flex gap-5 overflow-x-auto lg:grid lg:content-start lg:gap-0">
          {tabs.map((item) => (
            <button
              className={`whitespace-nowrap border-b py-4 text-left text-xs uppercase tracking-[0.1em] ${tab === item ? "border-black font-semibold" : "border-neutral-300 text-neutral-500"}`}
              key={item}
              onClick={() => setTab(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </aside>
        <section>
          <div className="flex items-center gap-5 border-b border-neutral-300 pb-8">
            <span className="grid size-16 place-items-center rounded-full bg-black text-lg text-white">
              {(user.user_metadata.full_name || user.email || "U").slice(0, 1).toUpperCase()}
            </span>
            <div>
              <h2 className="display text-3xl uppercase">
                {user.user_metadata.full_name || "Cataloguer member"}
              </h2>
              <p className="mt-1 text-sm text-neutral-500">{user.email}</p>
            </div>
          </div>
          {tab === "Overview" ? (
            <>
              <div className="grid border-b border-neutral-300 sm:grid-cols-3">
                {[
                  ["Purchases", "0"],
                  ["Sales", "0"],
                  [
                    "Active listings",
                    products.filter((item) => item.seller === "You").length.toString(),
                  ],
                ].map(([label, value]) => (
                  <div
                    className="border-r border-neutral-300 py-8 last:border-r-0 sm:px-7"
                    key={label}
                  >
                    <p className="display text-5xl">{value}</p>
                    <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-neutral-500">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-10">
                <SectionTitle eyebrow="Recent activity" title="Your timeline" />
                <div className="grid min-h-52 place-items-center bg-neutral-100 text-center">
                  <div>
                    <p className="display text-2xl uppercase">Nothing here yet</p>
                    <p className="mt-2 text-xs text-neutral-500">
                      Your purchases and sales will appear here.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-10 min-h-80 border border-neutral-300 p-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                {tab}
              </p>
              <h3 className="display mt-4 text-3xl uppercase">{tab}</h3>
              <p className="mt-4 max-w-lg text-sm leading-6 text-neutral-500">
                This section is connected to your private account records and will populate as you
                use the marketplace.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function CartPage({ cart, remove }: { cart: Product[]; remove: (id: string) => void }) {
  const total = cart.reduce((sum, product) => sum + product.price, 0);
  if (!cart.length)
    return <EmptyState title="Your bag is empty" action="Explore the catalogue" to="catalog" />;
  return (
    <main className="px-5 py-12 lg:px-10">
      <div className="border-b border-neutral-300 pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]">
          Bag / {cart.length} unique pieces
        </p>
        <h1 className="display mt-3 text-5xl uppercase sm:text-7xl">Your selection.</h1>
      </div>
      <div className="grid gap-12 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          {cart.map((product) => (
            <article
              className="grid grid-cols-[110px_1fr_auto] gap-5 border-b border-neutral-300 py-5 sm:grid-cols-[160px_1fr_auto]"
              key={product.id}
            >
              <img
                alt={product.name}
                className="aspect-[3/4] w-full object-cover"
                src={product.image}
              />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-neutral-500">
                  {product.brand}
                </p>
                <h2 className="mt-2 text-sm font-medium">{product.name}</h2>
                <p className="mt-3 font-mono text-[9px] uppercase text-neutral-500">
                  {product.size} · Qty 1 of 1
                </p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <p className="font-mono text-xs">{formatPrice(product.price)}</p>
                <button
                  aria-label={`Remove ${product.name}`}
                  onClick={() => remove(product.id)}
                  type="button"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
        <aside className="h-fit bg-neutral-100 p-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em]">Order summary</p>
          <div className="mt-6 grid gap-4 border-y border-neutral-300 py-5 text-sm">
            <span className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono">{formatPrice(total)}</span>
            </span>
            <span className="flex justify-between">
              <span>Shipping</span>
              <span className="font-mono">Calculated next</span>
            </span>
          </div>
          <span className="mt-5 flex justify-between">
            <b>Total</b>
            <b className="font-mono">{formatPrice(total)}</b>
          </span>
          <AppButton className="mt-7 w-full" onClick={() => (window.location.hash = "#/checkout")}>
            Proceed to checkout
          </AppButton>
          <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.12em] text-neutral-500">
            Each piece is reserved once purchased
          </p>
        </aside>
      </div>
    </main>
  );
}

function CheckoutPage({
  cart,
  user,
  complete,
  notify,
}: {
  cart: Product[];
  user: User | null;
  complete: () => void;
  notify: (notice: Notice) => void;
}) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    email: user?.email || "",
    name: user?.user_metadata.full_name || "",
    address: "",
    city: "",
    postal: "",
  });
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  if (!cart.length && !done)
    return <EmptyState title="Add a piece before checkout" action="Explore pieces" to="catalog" />;
  if (done)
    return (
      <main className="grid min-h-[65vh] place-items-center px-6 text-center">
        <div>
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-black text-white">
            <Check className="size-7" />
          </span>
          <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.2em]">
            Order confirmed / Simulation
          </p>
          <h1 className="display mt-4 text-5xl uppercase">Thank you.</h1>
          <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-neutral-500">
            This demonstration order is complete. No real payment was processed.
          </p>
          <AppButton
            className="mt-8"
            onClick={() => (window.location.hash = user ? "#/account" : "#/home")}
          >
            Continue
          </AppButton>
        </div>
      </main>
    );
  const next = async () => {
    if (step < 4) return setStep(step + 1);
    if (user && cart.length === 1 && !cart[0].id.startsWith("archive-")) {
      const { error } = await supabase.rpc("purchase_product", {
        target_product: cart[0].id,
        address_snapshot: form,
      });
      if (error)
        return notify({
          tone: "error",
          message: error.message.includes("PRODUCT_UNAVAILABLE")
            ? "This unique piece is no longer available."
            : error.message,
        });
    }
    complete();
    setDone(true);
  };
  return (
    <main className="px-5 py-12 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em]">
          Secure checkout / Demonstration
        </p>
        <h1 className="display mt-3 text-5xl uppercase sm:text-7xl">Complete your order.</h1>
        <div className="mt-9">
          <Progress
            current={step}
            labels={["Identity", "Address", "Shipping", "Payment", "Review"]}
          />
        </div>
        <div className="grid min-h-[430px] items-start gap-12 py-12 lg:grid-cols-[1fr_320px]">
          <div>
            {step === 0 && (
              <div className="grid gap-7">
                <TextField
                  label="Email"
                  onChange={(value) => update("email", value)}
                  required
                  type="email"
                  value={form.email}
                />
                <TextField
                  label="Full name"
                  onChange={(value) => update("name", value)}
                  required
                  value={form.name}
                />
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-7 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <TextField
                    label="Address"
                    onChange={(value) => update("address", value)}
                    required
                    value={form.address}
                  />
                </div>
                <TextField
                  label="City"
                  onChange={(value) => update("city", value)}
                  required
                  value={form.city}
                />
                <TextField
                  label="Postal code"
                  onChange={(value) => update("postal", value)}
                  required
                  value={form.postal}
                />
              </div>
            )}
            {step === 2 && (
              <Choice title="Standard tracked delivery" detail="3–5 working days · €6" selected />
            )}
            {step === 3 && (
              <div>
                <div className="border border-neutral-300 bg-neutral-100 p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em]">
                    Payment simulation
                  </p>
                  <p className="mt-3 text-sm leading-6 text-neutral-600">
                    No card details are collected and no payment is processed. A real provider can
                    be connected in a future operational phase.
                  </p>
                </div>
                <Choice title="Demonstration payment" detail="Clearly marked simulation" selected />
              </div>
            )}
            {step === 4 && (
              <div>
                <h2 className="display text-3xl uppercase">Review your order</h2>
                <p className="mt-4 text-sm leading-6 text-neutral-500">
                  Confirm your unique pieces and delivery details. This demonstration will not
                  charge you.
                </p>
                {cart.map((item) => (
                  <div
                    className="mt-6 flex items-center gap-4 border-y border-neutral-300 py-4"
                    key={item.id}
                  >
                    <img alt={item.name} className="h-24 w-20 object-cover" src={item.image} />
                    <div className="flex-1">
                      <p className="text-xs uppercase text-neutral-500">{item.brand}</p>
                      <p className="mt-1 text-sm">{item.name}</p>
                    </div>
                    <p className="font-mono text-xs">{formatPrice(item.price)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <aside className="bg-neutral-100 p-6">
            <p className="font-mono text-[10px] uppercase">Total</p>
            <p className="display mt-3 text-4xl">
              {formatPrice(cart.reduce((sum, item) => sum + item.price, 0) + 6)}
            </p>
            <p className="mt-2 text-xs text-neutral-500">Includes €6 tracked delivery</p>
          </aside>
        </div>
        <div className="flex justify-between border-t border-neutral-300 pt-6">
          <AppButton disabled={step === 0} onClick={() => setStep(step - 1)} variant="ghost">
            <ArrowLeft className="size-4" /> Back
          </AppButton>
          <AppButton onClick={next}>
            {step === 4 ? "Confirm simulated order" : "Continue"} <ArrowRight className="size-4" />
          </AppButton>
        </div>
      </div>
    </main>
  );
}

function Choice({ title, detail, selected }: { title: string; detail: string; selected: boolean }) {
  return (
    <div
      className={`mt-5 flex items-center gap-4 border p-5 ${selected ? "border-black" : "border-neutral-300"}`}
    >
      <span
        className={`grid size-5 place-items-center rounded-full border ${selected ? "border-black bg-black text-white" : "border-neutral-400"}`}
      >
        {selected && <Check className="size-3" />}
      </span>
      <div>
        <p className="text-sm">{title}</p>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.1em] text-neutral-500">
          {detail}
        </p>
      </div>
    </div>
  );
}

function EmptyState({ title, action, to }: { title: string; action: string; to: string }) {
  return (
    <main className="grid min-h-[65vh] place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">
          The Cataloguer
        </p>
        <h1 className="display mt-5 text-4xl uppercase sm:text-6xl">{title}</h1>
        <AppButton className="mt-8" onClick={() => (window.location.hash = `#/${to}`)}>
          {action}
        </AppButton>
      </div>
    </main>
  );
}

function AboutPage() {
  return (
    <main>
      <section className="grid lg:grid-cols-2">
        <div className="flex items-center px-6 py-24 lg:px-16">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]">About / Circularity</p>
            <h1 className="display mt-5 text-6xl uppercase leading-[0.92] sm:text-8xl">
              A catalogue without an ending.
            </h1>
            <p className="mt-9 max-w-xl text-sm leading-7 text-neutral-600">
              The Cataloguer treats second-hand fashion with the visual care and information quality
              of a premium retail environment. Every listing is a record, every purchase a
              continuation.
            </p>
          </div>
        </div>
        <img
          alt="Close-up of a carefully made garment"
          className="min-h-[70vh] size-full object-cover grayscale"
          src="/images/shirt.jpg"
        />
      </section>
      <section className="grid gap-px bg-neutral-300 border-y border-neutral-300 sm:grid-cols-3">
        {[
          ["01", "Document", "Clear photography and precise condition notes create trust."],
          ["02", "Circulate", "Unique pieces remain discoverable only while available."],
          ["03", "Continue", "Purchases and sales become part of one shared account history."],
        ].map(([num, title, text]) => (
          <div className="bg-white p-8 lg:p-12" key={num}>
            <p className="font-mono text-[10px]">{num}</p>
            <h2 className="display mt-16 text-3xl uppercase">{title}</h2>
            <p className="mt-4 text-sm leading-6 text-neutral-500">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

function NoticeBar({ notice, dismiss }: { notice: Notice; dismiss: () => void }) {
  return (
    <div
      className={`fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-4 border px-5 py-4 shadow-xl ${notice.tone === "error" ? "border-black bg-white" : notice.tone === "success" ? "border-white bg-black text-white" : "border-neutral-400 bg-white"}`}
    >
      <p className="text-xs leading-5">{notice.message}</p>
      <button aria-label="Dismiss" onClick={dismiss} type="button">
        <X className="size-4" />
      </button>
    </div>
  );
}

export default function App() {
  const [location, setLocation] = useState(routeFromHash);
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [cart, setCart] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const onHash = () => {
      setLocation(routeFromHash());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHash);
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) =>
      setUser(session?.user ?? null),
    );
    supabase
      .from("products")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data?.length)
          setProducts(
            data.map((item) => ({
              id: item.id,
              name: item.name,
              brand: item.brand,
              category: item.category,
              size: item.size,
              condition: item.condition,
              price: Number(item.price),
              description: item.description,
              image: item.image_urls?.[0] || "/images/coat.jpg",
              seller: "The Cataloguer member",
              status: item.status,
              isNew: true,
            })),
          );
      });
    return () => {
      window.removeEventListener("hashchange", onHash);
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!window.location.hash) window.location.hash = "#/home";
  }, []);

  const notify = (value: Notice) => {
    setNotice(value);
    window.setTimeout(() => setNotice(null), 4500);
  };
  const addToCart = (product: Product) => {
    if (cart.some((item) => item.id === product.id))
      return notify({ tone: "info", message: "This unique piece is already in your bag." });
    setCart((current) => [...current, product]);
    notify({ tone: "success", message: `${product.name} added to your bag.` });
  };
  const page = {
    home: <HomePage products={products} />,
    catalog: <CatalogPage products={products} />,
    product: (
      <ProductPage
        addToCart={addToCart}
        product={products.find((product) => product.id === location.id)}
        products={products}
      />
    ),
    sell: (
      <SellPage
        notify={notify}
        onPublished={(product) => setProducts((current) => [product, ...current])}
        user={user}
      />
    ),
    account: <AccountPage notify={notify} products={products} user={user} />,
    cart: (
      <CartPage
        cart={cart}
        remove={(id) => setCart((current) => current.filter((item) => item.id !== id))}
      />
    ),
    checkout: <CheckoutPage cart={cart} complete={() => setCart([])} notify={notify} user={user} />,
    auth: <AuthPage notify={notify} />,
    about: <AboutPage />,
  }[location.route];

  return (
    <div className="min-h-screen bg-white text-black">
      <Header cartCount={cart.length} user={user} />
      {page}
      {!["auth", "checkout"].includes(location.route) && <Footer />}
      {notice && <NoticeBar dismiss={() => setNotice(null)} notice={notice} />}
    </div>
  );
}
