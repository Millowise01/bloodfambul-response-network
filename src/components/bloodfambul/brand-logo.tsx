import droplet from '@/assets/droplet-white.asset.json';
export function BrandLogo(){return <span className="flex items-center gap-3 min-w-0"><img src={droplet.url} alt="" className="brand-symbol"/><span className="min-w-0"><span className="brand-name block">Blood<span>Fambul</span></span><span className="brand-tagline block">Family donors, ready before the emergency.</span></span></span>;}
