import "./style.css";
import { DEPOLAMA } from "./config.js";
import { musteriBaslat } from "./musteri.js";
import { yonetimBaslat } from "./yonetim.js";

console.log("BPR103 Ödev 2 | Murat Totur | 260053035");

const musteriBtn = document.getElementById("sekme-musteri-btn");
const yonetimBtn = document.getElementById("sekme-yonetim-btn");
const musteriBolum = document.getElementById("bolum-musteri");
const yonetimBolum = document.getElementById("bolum-yonetim");

let menuYenilenmeli = false;
const musteri = musteriBaslat();
const yonetim = yonetimBaslat(() => {
  menuYenilenmeli = true;
});

function sekmeSec(sekme) {
  const yonetimMi = sekme === "yonetim";
  musteriBtn.classList.toggle("secili", !yonetimMi);
  yonetimBtn.classList.toggle("secili", yonetimMi);
  musteriBolum.classList.toggle("gizli", yonetimMi);
  yonetimBolum.classList.toggle("gizli", !yonetimMi);
  localStorage.setItem(DEPOLAMA.SEKME, sekme);

  if (yonetimMi) {
    yonetim.yukle();
  } else if (menuYenilenmeli) {
    menuYenilenmeli = false;
    musteri.yenile();
  }
}

musteriBtn.addEventListener("click", () => sekmeSec("musteri"));
yonetimBtn.addEventListener("click", () => sekmeSec("yonetim"));

const kayitliSekme = localStorage.getItem(DEPOLAMA.SEKME) || "musteri";
sekmeSec(kayitliSekme);
