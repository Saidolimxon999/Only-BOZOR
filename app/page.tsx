"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search, ShoppingBag, MapPin, Truck, ScanLine, Plus, Minus, X,
  ArrowUpRight, SlidersHorizontal, Heart, Star, Clock3, Store,
  ChevronRight, Sparkles, Navigation, PackageCheck, Menu
} from "lucide-react";

type Order = { id:string; items:{name:string;qty:number;price:number;emoji:string}[]; total:number; address:string; payment:string; courierFee:number; status:string; eta:string; createdAt:string };
type Product = {
  id:number; name:string; shop:string; price:number; oldPrice?:number;
  category:string; emoji:string; color:string; rating:number; unit:string;
};
const products:Product[] = [
  {id:1,name:"Qizil olma",shop:"Markaziy dehqon bozori",price:12000,oldPrice:15000,category:"Meva va sabzavot",emoji:"🍎",color:"rose",rating:4.9,unit:"1 kg"},
  {id:2,name:"Tabiiy sut",shop:"Baraka market",price:14000,category:"Sut mahsulotlari",emoji:"🥛",color:"blue",rating:4.8,unit:"1 litr"},
  {id:3,name:"Tandir non",shop:"Samarqand nonlari",price:4000,oldPrice:5000,category:"Non va pishiriqlar",emoji:"🥖",color:"amber",rating:5,unit:"1 dona"},
  {id:4,name:"Shirin pomidor",shop:"Markaziy dehqon bozori",price:9000,category:"Meva va sabzavot",emoji:"🍅",color:"red",rating:4.7,unit:"1 kg"},
  {id:5,name:"Tabiiy asal",shop:"Asal House",price:48000,oldPrice:55000,category:"Tabiiy mahsulotlar",emoji:"🍯",color:"gold",rating:4.9,unit:"500 g"},
  {id:6,name:"Yangi tuxum",shop:"Baraka market",price:17000,category:"Sut mahsulotlari",emoji:"🥚",color:"cream",rating:4.8,unit:"10 dona"},
  {id:7,name:"Shirin qulupnay",shop:"Bog‘bon market",price:26000,category:"Meva va sabzavot",emoji:"🍓",color:"pink",rating:4.9,unit:"500 g"},
  {id:8,name:"Yashil bodring",shop:"Markaziy dehqon bozori",price:7000,category:"Meva va sabzavot",emoji:"🥒",color:"green",rating:4.6,unit:"1 kg"}
];
const categories=[
  {name:"Barchasi",icon:"✦"},
  {name:"Meva va sabzavot",icon:"🥑"},
  {name:"Sut mahsulotlari",icon:"🥛"},
  {name:"Non va pishiriqlar",icon:"🥐"},
  {name:"Tabiiy mahsulotlar",icon:"🍯"}
];
const shops=[
  {name:"Markaziy dehqon bozori",kind:"Dehqon bozori",distance:"1.2 km",emoji:"🥬",rating:"4.9",tag:"Eng ko‘p tanlangan"},
  {name:"Baraka market",kind:"Supermarket",distance:"0.8 km",emoji:"🛒",rating:"4.8",tag:"Tez yetkazish"},
  {name:"Samarqand nonlari",kind:"Nonvoyxona",distance:"1.6 km",emoji:"🥖",rating:"5.0",tag:"Yangi pishgan"}
];
const promoItems=[
  {id:101,name:"Tuyaqush yog‘i (Emu Oil), 60 ml",price:59000,oldPrice:340000,discount:83,shop:"Suzma Market",emoji:"🧴",category:"Parvarish"},
  {id:102,name:"Avtomobil yuvish uchun to‘plam",price:99000,oldPrice:399000,discount:75,shop:"Suzma Market",emoji:"🚗",category:"Avto"},
  {id:103,name:"Portativ karaoke kolonka",price:399000,oldPrice:1500000,discount:73,shop:"Suzma Market",emoji:"🔊",category:"Elektronika"},
  {id:104,name:"Ayollar qo‘l soati",price:69000,oldPrice:259000,discount:73,shop:"Suzma Market",emoji:"⌚",category:"Aksessuar"},
  {id:105,name:"Elektr skovorodka",price:65000,oldPrice:220000,discount:70,shop:"Suzma Market",emoji:"🍳",category:"Oshxona"},
  {id:106,name:"Universal telefon ushlagichi",price:49000,oldPrice:150000,discount:67,shop:"Suzma Market",emoji:"📱",category:"Aksessuar"}
];
const money=(n:number)=>new Intl.NumberFormat("uz-UZ").format(n)+" so‘m";

export default function Home(){
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("Barchasi");
  const [cart,setCart]=useState<Record<number,number>>({});
  const [favorites,setFavorites]=useState<number[]>([]);
  const [cartOpen,setCartOpen]=useState(false);
  const [mobileMenu,setMobileMenu]=useState(false);
  const [notice,setNotice]=useState("");
  const [activeTab,setActiveTab]=useState("Tavsiya etiladi");
  const [activeBottom,setActiveBottom]=useState("home");
  const [checkoutOpen,setCheckoutOpen]=useState(false);
  const [deliveryAddress,setDeliveryAddress]=useState("");
  const [paymentMethod,setPaymentMethod]=useState("Naqd pul");
  const [orders,setOrders]=useState<Order[]>([]);
  const [courierJobs,setCourierJobs]=useState([{id:"DEMO-241",pickup:"Baraka market",drop:"Markaziy bozor atrofi",distance:"2.4 km",fee:18000,status:"Yangi buyurtma"},{id:"DEMO-242",pickup:"Samarqand nonlari",drop:"Shahar markazi",distance:"3.1 km",fee:22000,status:"Yangi buyurtma"},{id:"DEMO-243",pickup:"Bog‘bon market",drop:"Yaqin turar-joy hududi",distance:"1.7 km",fee:15000,status:"Yangi buyurtma"}]);
  const [courierLocation,setCourierLocation]=useState<{lat:number;lon:number}|null>(null);
  const [locationMessage,setLocationMessage]=useState("Joylashuv hali aniqlanmagan.");
  const [shopObjects,setShopObjects]=useState([{id:1,type:"shelf",emoji:"🗄️",name:"Javon"},{id:2,type:"product",emoji:"🍎",name:"Olma"},{id:3,type:"product",emoji:"🥛",name:"Sut"}]);
  const [shopItem,setShopItem]=useState("🍎|Olma");
  const [storageReady,setStorageReady]=useState(false);
  const [introVisible,setIntroVisible]=useState(true);
  const [introStarted,setIntroStarted]=useState(false);
  const introVoiceStarted=useRef(false);
  const speakIntro=()=>{
    if(!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)){
      toast("Bu brauzer ovozli o‘qishni qo‘llamaydi.");
      return;
    }
    const synth=window.speechSynthesis;
    introVoiceStarted.current=true;
    synth.cancel();
    synth.resume();
    const utterance=new SpeechSynthesisUtterance("Butun dunyo bo‘ylab xaridlar boshlandi. Va bittasi aynan sizga yaqin. Eng arzoni topiladi. Eng arzoni kerakmi? Only Bozor. Chegirmalar va eng arzon narxlar bir joyda.");
    utterance.rate=0.9;
    utterance.pitch=1;
    const voices=synth.getVoices();
    const selected=voices.find(v=>v.lang.toLowerCase().startsWith("uz")) || voices.find(v=>v.lang.toLowerCase().startsWith("ru")) || voices.find(v=>v.default) || voices[0];
    if(selected){
      utterance.voice=selected;
      utterance.lang=selected.lang;
    }else{
      utterance.lang="uz-UZ";
    }
    utterance.onstart=()=>setNotice("ONLY BOZOR tanishtiruvi boshlandi");
    utterance.onerror=()=>{introVoiceStarted.current=false;setNotice("Ovoz brauzer tomonidan bloklandi. Ekranga bir marta teging.");};
    synth.speak(utterance);
  };

  // Kirish animatsiyasi sahifa ochilishi bilan boshlanadi. Brauzer avtomatik ovozni
  // bloklasa, birinchi foydalanuvchi teginishida ovoz qayta ishga tushadi.
  useEffect(()=>{
    setIntroStarted(true);
    const timer=window.setTimeout(()=>speakIntro(),650);
    const unlock=()=>{if(!introVoiceStarted.current) speakIntro();};
    window.addEventListener("pointerdown",unlock,{once:true});
    window.addEventListener("keydown",unlock,{once:true});
    return ()=>{
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown",unlock);
      window.removeEventListener("keydown",unlock);
    };
  },[]);

  useEffect(()=>{
    try {
      const saved=localStorage.getItem("only-bozor-state-v1");
      if(saved){
        const data=JSON.parse(saved);
        if(data && typeof data==="object"){
          if(data.cart && typeof data.cart==="object") setCart(data.cart);
          if(Array.isArray(data.orders)) setOrders(data.orders);
          if(Array.isArray(data.favorites)) setFavorites(data.favorites);
          if(Array.isArray(data.shopObjects)) setShopObjects(data.shopObjects);
        }
      }
    } catch { /* Noto‘g‘ri yoki bloklangan saqlangan ma’lumotni e’tiborsiz qoldiramiz. */ }
    setStorageReady(true);
  },[]);
  useEffect(()=>{
    if(!storageReady) return;
    try {
      localStorage.setItem("only-bozor-state-v1",JSON.stringify({cart,orders,favorites,shopObjects}));
    } catch { toast("Brauzer xotirasiga saqlab bo‘lmadi."); }
  },[storageReady,cart,orders,favorites,shopObjects]);
  const courierFee=15000;
  const filtered=useMemo(()=>products.filter(p=>(category==="Barchasi"||p.category===category)&&(p.name+" "+p.shop).toLowerCase().includes(query.toLowerCase())),[category,query]);
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const total=products.reduce((s,p)=>s+p.price*(cart[p.id]||0),0);
  const add=(id:number)=>setCart(v=>({...v,[id]:(v[id]||0)+1}));
  const subtract=(id:number)=>setCart(v=>({...v,[id]:Math.max(0,(v[id]||0)-1)}));
  const toggleFavorite=(id:number)=>setFavorites(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
  const toast=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(""),2600);};
  const goTo=(id:string)=>{setActiveBottom(id);document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});setMobileMenu(false);};
  useEffect(()=>{
    const ids=["home","catalog","promotions","markets","orders","courier","3d-shop"];
    const nodes=ids.map(id=>document.getElementById(id)).filter((node):node is HTMLElement=>node instanceof HTMLElement);
    if(!("IntersectionObserver" in window)) return;
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(visible) setActiveBottom(visible.target.id);
    },{rootMargin:"-18% 0px -58% 0px",threshold:[0,.15,.35,.6]});
    nodes.forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  },[]);

  const detectLocation=()=>{if(!navigator.geolocation){setLocationMessage("Brauzer joylashuvni qo‘llamaydi.");return;}setLocationMessage("Joylashuv aniqlanmoqda…");navigator.geolocation.getCurrentPosition(pos=>{setCourierLocation({lat:pos.coords.latitude,lon:pos.coords.longitude});setLocationMessage("Joylashuv aniqlandi · GPS ruxsati berilgan.");},()=>setLocationMessage("Joylashuvga ruxsat berilmadi yoki GPS ishlamadi."),{enableHighAccuracy:true,timeout:12000});};
  const acceptCourierJob=(id:string)=>{setCourierJobs(v=>v.map(j=>j.id===id?{...j,status:"Siz qabul qildingiz"}:j));toast(id+" buyurtmasi demo rejimda qabul qilindi.");};
  const addShopObject=(type:"shelf"|"product")=>{const [emoji,name]=shopItem.split("|");setShopObjects(v=>[...v,{id:Date.now(),type,emoji:type==="shelf"?"🗄️":emoji,name:type==="shelf"?"Yangi javon":name}]);};
  const placeOrder=()=>{if(count===0){toast("Avval savatchaga mahsulot qo‘shing.");return;}if(!deliveryAddress.trim()){toast("Yetkazib berish manzilini kiriting.");return;}const order:Order={id:"OB-"+Date.now().toString().slice(-7),items:products.filter(p=>cart[p.id]>0).map(p=>({name:p.name,qty:cart[p.id],price:p.price,emoji:p.emoji})),total:total+courierFee,address:deliveryAddress.trim(),payment:paymentMethod,courierFee,status:"Buyurtma qabul qilindi",eta:"45–60 daqiqa (demo taxmin)",createdAt:new Date().toLocaleString("uz-UZ")};setOrders(v=>[order,...v]);setCart({});setCheckoutOpen(false);setCartOpen(false);setActiveBottom("orders");setTimeout(()=>document.getElementById("orders")?.scrollIntoView({behavior:"smooth"}),100);toast("Buyurtma "+order.id+" yaratildi. Demo rejimda saqlandi.");};

  return <main className="app-shell">\n    {introVisible&&<div className={introStarted?"only-bozor-intro intro-started":"only-bozor-intro"} role="dialog" aria-label="ONLY BOZOR tanishtiruv animatsiyasi">
      <div className="intro-topline"><span className="intro-logo">O</span><span>ONLY <b>BOZOR</b></span><small>YANGI SAVDO TAJRIBASI</small></div>
      <div className="intro-stage">
        <div className="intro-globe"><div className="globe-grid"/><span>🌍</span><i className="globe-orbit orbit-a"/><i className="globe-orbit orbit-b"/></div>
        <div className="intro-basket">🛒<span>🍎</span><span>🥑</span><span>🥖</span></div>
        <div className="intro-phone"><div className="phone-speaker"/><div className="phone-screen"><b>ONLY BOZOR</b><div className="phone-items"><span>🍎</span><span>🥛</span><span>🥑</span></div><strong>−50%</strong><small>ENG YAXSHI NARXLAR</small></div></div>
        <div className="intro-market"><div className="market-sign">ONLY BOZOR <small>YANGI BOZOR</small></div><div className="market-awning"/><div className="market-counter"><span>🍎</span><span>🥖</span><span>🥑</span><span>🍊</span></div><div className="market-person">🧑‍🌾</div></div>
        <div className="intro-orbit intro-orbit-one"/><div className="intro-orbit intro-orbit-two"/>
      </div>
      <div className="intro-copy"><span className="intro-kicker">XARID QILISHNING YANGI USULI</span><h1>Butun bozor<br/><em>bir joyda.</em></h1><p>Yaqin do‘konlar. Qulay narxlar. Aqlli xarid.</p></div>
      <div className="intro-bottom"><button className="intro-enter" onClick={()=>{setIntroVisible(false);window.speechSynthesis?.cancel();}}>Bozorga kirish <span>↗</span></button><button className="intro-skip" onClick={()=>{setIntroVisible(false);window.speechSynthesis?.cancel();}}>O‘tkazib yuborish</button></div>
      <div className="intro-progress"><i/></div>
    </div>}

    <div className="announcement"><Sparkles size={13}/> ONLY BOZOR — xarid qilishning yangi usuli <span>Hammasi bir platformada</span></div>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-symbol">O</span><span className="brand-name">ONLY <b>BOZOR</b><small>Aqlli savdo maydoni</small></span></a>
      <nav className={mobileMenu?"nav-links nav-open":"nav-links"}>
        <a className="active" href="#home">Bosh sahifa</a><a href="#catalog">Mahsulotlar</a><a href="#markets">Bozorlar</a><a href="#delivery">Yetkazib berish</a>
      </nav>
      <div className="header-actions">
        <a className="cart-action" href="/Only-BOZOR/kirish/" style={{textDecoration:"none"}}>Kirish / Ro‘yxatdan o‘tish</a><button className="icon-action" aria-label="Sevimlilar" onClick={()=>toast("Sevimlilar: "+favorites.length+" ta mahsulot")}><Heart size={19}/></button>
        <button className="cart-action" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/><span>Savatcha</span><b>{count}</b></button>
        <button className="mobile-menu" onClick={()=>setMobileMenu(v=>!v)} aria-label="Menyu"><Menu/></button>
      </div>
    </header>

    <section className="hero" id="home">
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-dot"/> O‘ZBEKISTONNING YANGI MARKETPLACE’I</div>
        <h1>Bozorning eng<br/>yaxshi tomoni —<em> bir joyda.</em></h1>
        <p className="hero-description">Yaqin atrofdagi bozor va do‘konlarni kashf eting. Mahsulot narxlarini solishtiring va xaridingizni oson rejalashtiring.</p>
        <div className="hero-search"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"})}} placeholder="Nima xarid qilmoqchisiz?"/><button onClick={()=>document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"})}>Qidirish <ArrowUpRight size={16}/></button></div>
        <div className="hero-benefits"><span><i><PackageCheck size={15}/></i> Qulay xarid</span><span><i><MapPin size={15}/></i> Yaqin do‘konlar</span><span><i><Star size={15}/></i> Narxlarni solishtirish</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-glow"/>
        <div className="hero-image-card">
          <div className="hero-card-label"><span>BUGUNGI TANLOV</span><b><i/> YANGI</b></div>
          <div className="hero-food-art"><span className="food-large">🥑</span><span className="food-orange">🍊</span><span className="food-berry">🍓</span><span className="food-leaf">🌿</span></div>
          <div className="hero-card-bottom"><div><small>BOZORDAN SARALANDI</small><h3>Tabiiy va sarxil</h3><p>Har kuni yangi mahsulotlar</p></div><span className="round-arrow"><ArrowUpRight/></span></div>
        </div>
        <div className="floating-note note-top"><span className="note-icon"><MapPin size={16}/></span><span><b>Yaqin do‘konlar</b><small>Bir xaritada</small></span></div>
        <div className="floating-note note-bottom"><span className="note-icon mint"><Truck size={16}/></span><span><b>Yetkazib berish</b><small>Buyurtmangiz yo‘lda</small></span><span className="pulse-dot"/></div>
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
      </div>
    </section>

    <section className="trust-row"><div><b>01</b><span>Bozor va do‘konlar<small>Bitta katalogda</small></span></div><div><b>02</b><span>Qulay narx qidiruvi<small>Taqqoslash imkoniyati</small></span></div><div><b>03</b><span>Buyurtma kuzatuvi<small>Yetkazish holati</small></span></div><div><b>04</b><span>3D savdo konsepti<small>Rivojlantirish rejasida</small></span></div></section>

    <section className="catalog-section section" id="catalog">
      <div className="section-heading"><div><div className="eyebrow">SARALANGAN MAHSULOTLAR</div><h2>Bugun nimalar kerak?</h2><p>Mahsulotlarni ko‘ring va savatchangizga qo‘shing.</p></div><button className="text-link" onClick={()=>{setCategory("Barchasi");setQuery("")}}>Barchasini ko‘rish <ArrowUpRight size={17}/></button></div>
      <div className="catalog-toolbar"><div className="category-pills">{categories.map(c=><button key={c.name} className={category===c.name?"category-pill selected":"category-pill"} onClick={()=>setCategory(c.name)}><span>{c.icon}</span>{c.name}</button>)}</div><button className="filter-button" onClick={()=>toast("Qo‘shimcha filtrlar keyingi versiyada qo‘shiladi.")}><SlidersHorizontal size={16}/> Filtr</button></div>
      <div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}>
        <div className={"product-art art-"+p.color}><span className="product-emoji">{p.emoji}</span>{p.oldPrice&&<span className="discount-tag">CHEGIRMA</span>}<button className={favorites.includes(p.id)?"favorite-button favorited":"favorite-button"} onClick={()=>toggleFavorite(p.id)} aria-label="Sevimliga qo‘shish"><Heart size={17} fill={favorites.includes(p.id)?"currentColor":"none"}/></button><button className="quick-add" onClick={()=>add(p.id)}><Plus size={18}/></button></div>
        <div className="product-details"><small className="product-shop">{p.shop}</small><h3>{p.name}</h3><div className="rating-line"><Star size={13} fill="currentColor"/> {p.rating} <span>·</span> {p.unit}</div><div className="price-line"><b>{money(p.price)}</b>{p.oldPrice&&<del>{money(p.oldPrice)}</del>}</div><button className="add-to-cart" onClick={()=>add(p.id)}>{cart[p.id]?"Savatchada · "+cart[p.id]:"Savatchaga qo‘shish"} <Plus size={15}/></button></div>
      </article>)}</div>
      {filtered.length===0&&<div className="no-results">Bu so‘rov bo‘yicha mahsulot topilmadi. Boshqa nom bilan qidirib ko‘ring.</div>}
    </section>


    <section className="promotions-section section" id="promotions">
      <div className="section-heading"><div><div className="eyebrow">INTERNETDAGI TAKLIFLAR</div><h2>Hozirgi aksiyalar</h2><p>Hamkor do‘kon saytida ko‘rsatilgan chegirmali mahsulotlar.</p></div><a className="text-link" href="https://suzma-market.uz/" target="_blank" rel="noopener noreferrer">Barcha aksiyalar <ArrowUpRight size={17}/></a></div>
      <div className="promo-notice"><Sparkles size={16}/><span>Takliflar Suzma Market saytida ko‘rsatilgan narxlardan olindi. Narx, zaxira va chegirma muddati xarid vaqtida o‘zgarishi mumkin.</span></div>
      <div className="promo-grid">{promoItems.map(p=><article className="promo-card" key={p.id}>
        <div className="promo-art"><span>{p.emoji}</span><b>−{p.discount}%</b></div>
        <div className="promo-details"><small>{p.shop} · {p.category}</small><h3>{p.name}</h3><div className="promo-price"><b>{money(p.price)}</b><del>{money(p.oldPrice)}</del></div><a href="https://suzma-market.uz/" target="_blank" rel="noopener noreferrer" className="promo-link">Manbada tekshirish <ArrowUpRight size={15}/></a></div>
      </article>)}</div>
      <p className="promo-source">Manba: <a href="https://suzma-market.uz/" target="_blank" rel="noopener noreferrer">Suzma Market — Chegirmalar</a>. ONLY BOZOR bu takliflar sotuvchisi emas; xarid va to‘lov manba saytida amalga oshadi.</p>
    </section>

    <section className="markets-section section" id="markets">
      <div className="section-heading"><div><div className="eyebrow">SAVDO NUQTALARI</div><h2>Bozorlar va do‘konlar</h2><p>Atrofingizdagi savdo joylarini bitta joydan ko‘ring.</p></div><button className="text-link" onClick={()=>document.querySelector(".map-live")?.scrollIntoView({behavior:"smooth",block:"center"})}>Xaritani ochish <ArrowUpRight size={17}/></button></div>
      <div className="market-feature-grid"><div className="map-preview map-live"><iframe title="ONLY BOZOR OpenStreetMap xaritasi" loading="lazy" src={courierLocation ? "https://www.openstreetmap.org/export/embed.html?bbox="+(courierLocation.lon-0.025)+"%2C"+(courierLocation.lat-0.018)+"%2C"+(courierLocation.lon+0.025)+"%2C"+(courierLocation.lat+0.018)+"&layer=mapnik&marker="+courierLocation.lat+"%2C"+courierLocation.lon : "https://www.openstreetmap.org/export/embed.html?bbox=69.20%2C41.25%2C69.35%2C41.38&layer=mapnik"}/><div className="map-caption"><span><Navigation size={14}/> OPENSTREETMAP · API KALITSIZ</span><b>{courierLocation?"Sizning joylashuvingiz":"Toshkent xaritasi"}</b><small>{locationMessage}</small><button onClick={detectLocation}>Joylashuvimni ko‘rsatish</button><a href={courierLocation ? "https://www.openstreetmap.org/?mlat="+courierLocation.lat+"&mlon="+courierLocation.lon+"#map=16/"+courierLocation.lat+"/"+courierLocation.lon : "https://www.openstreetmap.org/#map=13/41.311/69.279"} target="_blank" rel="noreferrer">Katta xaritani ochish ↗</a></div></div>
      <div className="shop-cards">{shops.map((s,i)=><article className="shop-card" key={s.name}><div className={"shop-avatar shop-avatar-"+i}>{s.emoji}</div><div className="shop-info"><span>{s.kind}</span><h3>{s.name}</h3><div><Star size={12} fill="currentColor"/> {s.rating} <i/> <MapPin size={12}/> {s.distance}</div></div><button onClick={()=>toast(s.name+" — do‘kon sahifasi keyingi bosqichda.")} aria-label="Do‘konni ko‘rish"><ChevronRight size={19}/></button><small className="shop-tag">{s.tag}</small></article>)}</div></div>
    </section>

    <section className="virtual-section"><div className="virtual-copy"><div className="eyebrow">YANGI TAJRIBA · 3D</div><h2>Bozorni shunchaki ko‘rmang.<br/><em>Ichiga kiring.</em></h2><p>Virtual bozor konsepti: do‘konlar, javonlar va mahsulotlar bilan 3D muhit. Bu modul keyingi ishlab chiqish bosqichida haqiqiy interaktiv 3D ko‘rinishga aylantiriladi.</p><button onClick={()=>toast("3D bozor moduli hali ishlab chiqilmoqda.")}>3D loyiha haqida <ArrowUpRight size={17}/></button></div><div className="virtual-art"><div className="v-floor"/><div className="v-shop v-shop-a"><span>🥦　MEVA-SABZAVOT</span><div>🍎　🍊　🥑</div></div><div className="v-shop v-shop-b"><span>🥖　NONVOYXONA</span><div>🥐　🥨　🍞</div></div><div className="v-shop v-shop-c"><span>🛒　MARKET</span><div>🥛　🧀　🥚</div></div><div className="v-person">●</div><span className="v-label">3D BOZOR KONSEPTI</span></div></section>

    <section className="orders-section section" id="orders"><div className="section-heading"><div><div className="eyebrow">BUYURTMALAR TARIXI</div><h2>Buyurtmalarim</h2><p>Buyurtma holati, manzil va yetkazish ma’lumotlari.</p></div><span className="orders-count">{orders.length} ta</span></div>{orders.length===0?<div className="orders-empty"><PackageCheck size={30}/><b>Hozircha buyurtma yo‘q</b><small>Savatchadan buyurtma berganingizdan keyin shu yerda ko‘rinadi.</small></div>:orders.map(o=><article className="order-card" key={o.id}><div className="order-top"><div><small>BUYURTMA RAQAMI</small><b>{o.id}</b></div><span className="order-status">{o.status}</span></div><div className="order-items">{o.items.map((it,i)=><span key={i}>{it.emoji} {it.name} × {it.qty}</span>)}</div><div className="order-info-grid"><div><small>Yetkazish manzili</small><b>{o.address}</b></div><div><small>To‘lov turi</small><b>{o.payment}</b></div><div><small>Kuryer narxi</small><b>{money(o.courierFee)} · demo</b></div><div><small>Taxminiy yetib kelish</small><b>{o.eta}</b></div></div><div className="order-route"><div className="route-line"><span className="route-point done"/><i/><span className="route-point"/><i/><span className="route-point"/></div><div className="route-labels"><span>Buyurtma olindi</span><span>Tayyorlanmoqda</span><span>Kuryer yo‘lda</span></div><p><Navigation size={14}/> Kuryerning jonli joylashuvi hali ulanmagan. Yo‘nalish kuzatuvi hamkor kuryer API’si ulangach ishlaydi.</p></div><div className="order-bottom"><small>{o.createdAt}</small><b>Jami: {money(o.total)}</b></div></article>)}</section>

    <section className="courier-section section" id="courier"><div className="section-heading"><div><div className="eyebrow">KURYER MARKAZI</div><h2>Kuryer bo‘lib ishlash</h2><p>Buyurtmalar, yetkazish masofasi va kuryer haqini bir joyda ko‘ring.</p></div><span className="orders-count">Demo rejim</span></div><div className="courier-layout"><div className="courier-jobs"><h3><Truck size={17}/> Yangi buyurtmalar</h3>{courierJobs.map(j=><article className="courier-job" key={j.id}><div className="courier-job-top"><b>{j.id}</b><span className={j.status==="Yangi buyurtma"?"job-new":"job-accepted"}>{j.status}</span></div><div className="courier-stops"><span>📦 Olish: <b>{j.pickup}</b></span><span>📍 Yetkazish: <b>{j.drop}</b></span></div><div className="courier-job-meta"><span><Navigation size={13}/> {j.distance}</span><b>{money(j.fee)}</b></div><button disabled={j.status!=="Yangi buyurtma"} onClick={()=>acceptCourierJob(j.id)}>{j.status==="Yangi buyurtma"?"Buyurtmani qabul qilish":"Qabul qilindi"}</button></article>)}</div><div className="courier-map-card"><div className="courier-map-head"><div><h3><MapPin size={17}/> Kuryer joylashuvi</h3><p>{locationMessage}</p></div><button onClick={detectLocation}>Joylashuvni aniqlash</button></div>{courierLocation?<><iframe title="OpenStreetMap kuryer joylashuvi" src={`https://www.openstreetmap.org/export/embed.html?bbox=${courierLocation.lon-0.025}%2C${courierLocation.lat-0.018}%2C${courierLocation.lon+0.025}%2C${courierLocation.lat+0.018}&layer=mapnik&marker=${courierLocation.lat}%2C${courierLocation.lon}`} loading="lazy"/><a target="_blank" rel="noopener noreferrer" href={`https://www.openstreetmap.org/?mlat=${courierLocation.lat}&mlon=${courierLocation.lon}#map=16/${courierLocation.lat}/${courierLocation.lon}`}>Xaritani katta ochish ↗</a></>:<div className="map-no-location"><MapPin size={28}/><b>Xaritada joylashuvni ko‘rish</b><small>Joylashuvni aniqlash tugmasini bosing va brauzer ruxsatini bering. Xarita API kalitini talab qilmaydi.</small></div>}<p className="map-disclaimer">OpenStreetMap xaritasi · Kuryer GPS joylashuvi faqat ruxsat berilganda ko‘rsatiladi.</p></div></div><p className="demo-warning">Eslatma: buyurtmalar, masofa va kuryer haqi hozircha namuna ma’lumotlari. Haqiqiy kuryerlik xizmati uchun buyurtmalar server orqali taqsimlanishi va mahalliy mehnat/yosh talablariga rioya qilinishi kerak.</p></section>

    <section className="builder-section section" id="3d-shop"><div className="section-heading"><div><div className="eyebrow">VIRTUAL SAVDO JOYI</div><h2>3D do‘kon qurish</h2><p>Javon va mahsulotlarni sahnaga joylashtiring, do‘kon maketini yig‘ing.</p></div><span className="orders-count">{shopObjects.length} ta obyekt</span></div><div className="builder-toolbar"><select value={shopItem} onChange={e=>setShopItem(e.target.value)}><option value="🍎|Olma">🍎 Olma</option><option value="🥛|Sut">🥛 Sut</option><option value="🥖|Non">🥖 Non</option><option value="🍯|Asal">🍯 Asal</option><option value="🍅|Pomidor">🍅 Pomidor</option><option value="🥚|Tuxum">🥚 Tuxum</option></select><button onClick={()=>addShopObject("product")}><Plus size={15}/> Mahsulot joylash</button><button onClick={()=>addShopObject("shelf")}><Plus size={15}/> Javon qo‘shish</button><button className="builder-reset" onClick={()=>setShopObjects([{id:1,type:"shelf",emoji:"🗄️",name:"Javon"},{id:2,type:"product",emoji:"🍎",name:"Olma"},{id:3,type:"product",emoji:"🥛",name:"Sut"}])}>Qayta tiklash</button></div><div className="shop-builder"><div className="shop-room"><div className="room-back"><span>ONLY BOZOR · 3D SHOP</span></div><div className="room-floor"/><div className="room-objects">{shopObjects.map((o,i)=><div className={o.type==="shelf"?"room-shelf":"room-product"} key={o.id}><span>{o.emoji}</span><small>{o.name}</small></div>)}</div></div><aside className="shop-object-list"><h3>Joylashtirilgan narsalar</h3>{shopObjects.map(o=><div className="shop-object-row" key={o.id}><span>{o.emoji} {o.name}</span><button onClick={()=>setShopObjects(v=>v.filter(x=>x.id!==o.id))} aria-label="O‘chirish"><X size={14}/></button></div>)}<small>Bu hozircha brauzerdagi 3D uslubidagi interaktiv maket. Saqlash va boshqa foydalanuvchilarga ulashish backend qo‘shilgach ishlaydi.</small></aside></div></section>

    <section className="delivery-section section" id="delivery"><div className="delivery-icon"><Truck size={27}/></div><div className="delivery-copy"><div className="eyebrow">BUYURTMANI YETKAZISH</div><h2>Xaridingiz eshigingizgacha.</h2><p>Kuryer holati, taxminiy yetib kelish vaqti va buyurtma kuzatuvi server integratsiyasidan keyin ishga tushadi.</p></div><div className="delivery-steps"><span className="step-done">01 <small>Buyurtma</small></span><i/><span>02 <small>Tayyorlanmoqda</small></span><i/><span>03 <small>Yetkazish</small></span></div></section>

    <footer className="footer"><div className="footer-main"><a className="brand" href="#"><span className="brand-symbol">O</span><span className="brand-name">ONLY <b>BOZOR</b><small>Aqlli savdo maydoni</small></span></a><p>Mahalliy savdoni raqamli dunyo bilan bog‘laymiz.</p></div><div className="footer-links"><a href="#catalog">Mahsulotlar</a><a href="#markets">Bozorlar</a><a href="#delivery">Yetkazib berish</a></div><small>© 2026 ONLY BOZOR · V1 interfeys prototipi</small></footer>

    {cartOpen&&<div className="modal-backdrop" onClick={()=>setCartOpen(false)}><section className="cart-modal" onClick={e=>e.stopPropagation()}><div className="modal-heading"><div><small>XARIDLARINGIZ</small><h2>{checkoutOpen?"Buyurtmani rasmiylashtirish":"Savatcha"} <span>({count})</span></h2></div><button onClick={()=>setCartOpen(false)}><X/></button></div>{!checkoutOpen&&<>{products.filter(p=>cart[p.id]>0).map(p=><div className="cart-row" key={p.id}><span className="cart-emoji">{p.emoji}</span><div className="cart-product"><b>{p.name}</b><small>{money(p.price)}</small></div><div className="quantity"><button onClick={()=>subtract(p.id)}><Minus size={13}/></button><b>{cart[p.id]}</b><button onClick={()=>add(p.id)}><Plus size={13}/></button></div><strong>{money(p.price*cart[p.id])}</strong></div>)}{count===0&&<div className="empty-cart"><ShoppingBag size={35}/><b>Savatcha hozircha bo‘sh</b><small>Mahsulotlarni tanlab, savatchaga qo‘shing.</small></div>}<div className="cart-total"><span>Mahsulotlar jami</span><b>{money(total)}</b></div><button className="checkout-button" disabled={count===0} onClick={()=>setCheckoutOpen(true)}>Manzil va to‘lovni kiritish <ArrowUpRight size={17}/></button></>}{checkoutOpen&&<div className="checkout-form"><label>Yetkazib berish manzili</label><textarea value={deliveryAddress} onChange={e=>setDeliveryAddress(e.target.value)} placeholder="Viloyat, shahar, ko‘cha, uy va xonadon..." rows={3}/><label>To‘lov turi</label><select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}><option>Naqd pul</option><option>Kuryerga karta orqali (demo)</option><option>Onlayn to‘lov (hozircha ulanmagan)</option></select><div className="checkout-summary"><div><span>Mahsulotlar</span><b>{money(total)}</b></div><div><span>Kuryer xizmati</span><b>{money(courierFee)} <small>demo narx</small></b></div><div className="checkout-grand"><span>Jami</span><b>{money(total+courierFee)}</b></div><p>Yetib kelish: 45–60 daqiqa (namunaviy taxmin). Haqiqiy narx va vaqt kuryer xizmati ulanganda hisoblanadi.</p></div><button className="checkout-button" onClick={placeOrder}>Buyurtmani tasdiqlash <ArrowUpRight size={17}/></button><button className="back-cart" onClick={()=>setCheckoutOpen(false)}>Savatchaga qaytish</button></div>}<p className="secure-note">Demo rejim · haqiqiy to‘lov yoki kuryer chaqiruvi amalga oshirilmaydi</p></section></div>}
    {notice&&<div className="toast-message">{notice}</div>}

    <nav className="bottom-nav" aria-label="Asosiy navigatsiya">
      <button className={activeBottom==="home"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("home")}><Store size={19}/><span>Bosh sahifa</span></button>
      <button className={activeBottom==="catalog"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("catalog")}><Search size={19}/><span>Katalog</span></button>
      <button className={activeBottom==="promotions"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("promotions")}><Sparkles size={19}/><span>Aksiyalar</span></button>
      <button className={activeBottom==="markets"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("markets")}><MapPin size={19}/><span>Xarita</span></button>
      <button className={activeBottom==="orders"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("orders")}><PackageCheck size={19}/><span>Buyurtmalar</span>{orders.length>0&&<i>{orders.length}</i>}</button>
      <button className={activeBottom==="courier"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("courier")}><Truck size={19}/><span>Kuryer</span></button>
      <button className={activeBottom==="3d-shop"?"bottom-nav-item active":"bottom-nav-item"} onClick={()=>goTo("3d-shop")}><Store size={19}/><span>3D do‘kon</span></button>
      <span className="bottom-nav-drop" aria-hidden="true"/>
    </nav>
    <button className="cart-fab" onClick={()=>{setCheckoutOpen(false);setCartOpen(true);}} aria-label="Savatchani ochish"><ShoppingBag size={21}/>{count>0&&<i>{count}</i>}</button>
    <button className="scan-fab" onClick={()=>toast("Kamera orqali skanerlash keyingi bosqichda ulanadi.")} aria-label="Mahsulotni skanerlash"><ScanLine size={22}/></button>
  </main>;
}
