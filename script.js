const KEY_PRODUCTS='bsa_products', KEY_CATEGORIES='bsa_categories', KEY_PROMOS='bsa_promos', KEY_ORDERS='bsa_orders';
let cart = {};
function getData(k){ return JSON.parse(localStorage.getItem(k) || '[]'); }
function setData(k,d){ localStorage.setItem(k, JSON.stringify(d)); }
function seedData(){
  if(!localStorage.getItem(KEY_CATEGORIES))
  setData(KEY_CATEGORIES,[
    {id:1,nama:'makanan',info:'Menu Risol Matcha & Chocolate'}
  ]);

if(!localStorage.getItem(KEY_PRODUCTS))
  setData(KEY_PRODUCTS,[
    {
      id:1,
      nama:'Risol Matcha',
      harga:10000,
      kategori:'makanan',
      gambar:'matcha.jpeg',
      desc:'Risol dengan isian pasta matcha dan keju'
    },
    {
      id:2,
      nama:'Risol Chocolate',
      harga:10000,
      kategori:'makanan',
      gambar:'chocolate.jpeg',
      desc:'Risol dengan isian pasta chocolate dan keju'
    },
    {
      id:3,
      nama:'Risol Mix A',
      harga:15000,
      kategori:'makanan',
      gambar:'mix-a.jpeg',
      desc:'Risol isi 2 Matcha dan 1 Chocolate'
    },
    {
      id:4,
      nama:'Risol Mix B',
      harga:13000,
      kategori:'makanan',
      gambar:'mix-b.jpeg',
      desc:'Risol isi 2 Chocolate dan 1 Matcha'
    }
  ]);
 if(!localStorage.getItem(KEY_ORDERS)) setData(KEY_ORDERS,[]);
}
function showPage(id){ document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden')); document.getElementById(id).classList.remove('hidden'); if(id==='clientPage'){renderClientProducts('semua');renderCart();} if(id==='adminPage'){renderAdminAll();} window.scrollTo(0,0); }
function scrollToMenu(){ document.getElementById('clientMenu').scrollIntoView({behavior:'smooth'}); }
function rupiah(n){ return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function renderClientProducts(filter='semua'){
  const products=getData(KEY_PRODUCTS), list=document.getElementById('productList'); list.innerHTML='';
  products.filter(p=>filter==='semua'||p.kategori===filter).forEach(p=>{ const qty=cart[p.id]||0; list.innerHTML += `<div class="product-card"><img src="assets/${p.gambar}" onerror="this.src='assets/bubur-sapo.png'"><h3>${p.nama}</h3><small>${p.kategori}</small><p>${p.desc}</p><p class="price">${rupiah(p.harga)}</p><div class="qty-row"><button onclick="changeCart(${p.id},-1)">−</button><span>${qty}</span><button onclick="changeCart(${p.id},1)">+</button></div></div>`; });
}
function changeCart(id,val){ cart[id]=(cart[id]||0)+val; if(cart[id]<0) cart[id]=0; renderClientProducts('semua'); renderCart(); }
function renderCart(){ const products=getData(KEY_PRODUCTS), box=document.getElementById('cartList'); let total=0, html=''; Object.keys(cart).forEach(id=>{ const qty=cart[id], p=products.find(x=>x.id==id); if(p&&qty>0){ const sub=p.harga*qty; total+=sub; html += `<div class="cart-item"><span>${p.nama} x ${qty}</span><b>${rupiah(sub)}</b></div>`; }}); if(html==='') html='<p>Keranjang masih kosong.</p>'; html += `<div class="cart-total"><span>Total</span><b>${rupiah(total)}</b></div>`; box.innerHTML=html; }
function checkoutOrder(){ const nama=document.getElementById('customerName').value.trim(), alamat=document.getElementById('customerAddress').value.trim(); if(!nama||!alamat){alert('Isi nama dan alamat terlebih dahulu.');return;} const products=getData(KEY_PRODUCTS); let items=[], total=0; Object.keys(cart).forEach(id=>{const qty=cart[id], p=products.find(x=>x.id==id); if(p&&qty>0){items.push({id:p.id,nama:p.nama,harga:p.harga,qty,subtotal:p.harga*qty}); total+=p.harga*qty;}}); if(items.length===0){alert('Keranjang masih kosong.');return;} let orders=getData(KEY_ORDERS); orders.push({id:Date.now(),nama,alamat,items,total,status:'Menunggu'}); setData(KEY_ORDERS,orders); cart={}; document.getElementById('customerName').value=''; document.getElementById('customerAddress').value=''; renderClientProducts('semua'); renderCart(); alert('Pesanan berhasil dibuat dan masuk ke Admin.'); }
function loginAdmin(){ const u=document.getElementById('adminUser').value, p=document.getElementById('adminPass').value; if(u==='admin'&&p==='123'){showPage('adminPage');openAdminTab('dashboardTab');} else alert('Username atau password salah.'); }
function logoutAdmin(){ showPage('clientPage'); }
function openAdminTab(id){ document.querySelectorAll('.admin-tab').forEach(t=>t.classList.add('hidden')); document.getElementById(id).classList.remove('hidden'); renderAdminAll(); }
function renderAdminAll(){ renderStats(); renderCategoryOptions(); renderProductTable(); renderCategoryTable(); renderPromoTable(); renderOrderTable(); renderClientProducts('semua'); }
function renderStats(){ document.getElementById('statProduk').textContent=getData(KEY_PRODUCTS).length; document.getElementById('statKategori').textContent=getData(KEY_CATEGORIES).length; document.getElementById('statPromo').textContent=getData(KEY_PROMOS).length; document.getElementById('statPesanan').textContent=getData(KEY_ORDERS).length; }
function renderCategoryOptions(){ const select=document.getElementById('productCategory'); if(!select)return; select.innerHTML=''; getData(KEY_CATEGORIES).forEach(c=>select.innerHTML+=`<option value="${c.nama}">${c.nama}</option>`); }
function saveProduct(){ let products=getData(KEY_PRODUCTS); const id=document.getElementById('productId').value; const data={id:id?Number(id):Date.now(),nama:document.getElementById('productName').value,harga:Number(document.getElementById('productPrice').value),kategori:document.getElementById('productCategory').value,gambar:document.getElementById('productImage').value||'logo.jpeg',desc:document.getElementById('productDesc').value}; if(!data.nama||!data.harga){alert('Nama dan harga wajib diisi.');return;} if(id) products=products.map(p=>p.id==id?data:p); else products.push(data); setData(KEY_PRODUCTS,products); resetProductForm(); renderAdminAll(); }
function editProduct(id){ const p=getData(KEY_PRODUCTS).find(x=>x.id===id); document.getElementById('productId').value=p.id; document.getElementById('productName').value=p.nama; document.getElementById('productPrice').value=p.harga; document.getElementById('productCategory').value=p.kategori; document.getElementById('productImage').value=p.gambar; document.getElementById('productDesc').value=p.desc; }
function deleteProduct(id){ if(confirm('Hapus produk ini?')){ setData(KEY_PRODUCTS,getData(KEY_PRODUCTS).filter(p=>p.id!==id)); renderAdminAll(); } }
function resetProductForm(){ ['productId','productName','productPrice','productImage','productDesc'].forEach(id=>document.getElementById(id).value=''); }
function renderProductTable(){ const t=document.getElementById('productTable'); if(!t)return; t.innerHTML=getData(KEY_PRODUCTS).map(p=>`<tr><td>${p.nama}</td><td>${rupiah(p.harga)}</td><td>${p.kategori}</td><td><button class="action-btn edit" onclick="editProduct(${p.id})">Edit</button><button class="action-btn delete" onclick="deleteProduct(${p.id})">Hapus</button></td></tr>`).join(''); }
function saveCategory(){ let data=getData(KEY_CATEGORIES); const id=document.getElementById('categoryId').value; const cat={id:id?Number(id):Date.now(),nama:document.getElementById('categoryName').value,info:document.getElementById('categoryInfo').value}; if(!cat.nama){alert('Kategori wajib diisi.');return;} if(id)data=data.map(c=>c.id==id?cat:c); else data.push(cat); setData(KEY_CATEGORIES,data); resetCategoryForm(); renderAdminAll(); }
function editCategory(id){ const c=getData(KEY_CATEGORIES).find(x=>x.id===id); document.getElementById('categoryId').value=c.id; document.getElementById('categoryName').value=c.nama; document.getElementById('categoryInfo').value=c.info; }
function deleteCategory(id){ if(confirm('Hapus kategori ini?')){ setData(KEY_CATEGORIES,getData(KEY_CATEGORIES).filter(c=>c.id!==id)); renderAdminAll(); } }
function resetCategoryForm(){ document.getElementById('categoryId').value='';document.getElementById('categoryName').value='';document.getElementById('categoryInfo').value=''; }
function renderCategoryTable(){ const t=document.getElementById('categoryTable'); if(!t)return; t.innerHTML=getData(KEY_CATEGORIES).map(c=>`<tr><td>${c.nama}</td><td>${c.info}</td><td><button class="action-btn edit" onclick="editCategory(${c.id})">Edit</button><button class="action-btn delete" onclick="deleteCategory(${c.id})">Hapus</button></td></tr>`).join(''); }
function savePromo(){ let data=getData(KEY_PROMOS); const id=document.getElementById('promoId').value; const promo={id:id?Number(id):Date.now(),judul:document.getElementById('promoTitle').value,info:document.getElementById('promoInfo').value}; if(!promo.judul){alert('Judul promo wajib diisi.');return;} if(id)data=data.map(p=>p.id==id?promo:p); else data.push(promo); setData(KEY_PROMOS,data); resetPromoForm(); renderAdminAll(); }
function editPromo(id){ const p=getData(KEY_PROMOS).find(x=>x.id===id); document.getElementById('promoId').value=p.id; document.getElementById('promoTitle').value=p.judul; document.getElementById('promoInfo').value=p.info; }
function deletePromo(id){ if(confirm('Hapus promo ini?')){ setData(KEY_PROMOS,getData(KEY_PROMOS).filter(p=>p.id!==id)); renderAdminAll(); } }
function resetPromoForm(){ document.getElementById('promoId').value='';document.getElementById('promoTitle').value='';document.getElementById('promoInfo').value=''; }
function renderPromoTable(){ const t=document.getElementById('promoTable'); if(!t)return; t.innerHTML=getData(KEY_PROMOS).map(p=>`<tr><td>${p.judul}</td><td>${p.info}</td><td><button class="action-btn edit" onclick="editPromo(${p.id})">Edit</button><button class="action-btn delete" onclick="deletePromo(${p.id})">Hapus</button></td></tr>`).join(''); }
function updateOrderStatus(id,status){ let orders=getData(KEY_ORDERS); orders=orders.map(o=>o.id===id?{...o,status}:o); setData(KEY_ORDERS,orders); renderAdminAll(); }
function deleteOrder(id){ if(confirm('Hapus pesanan ini?')){ setData(KEY_ORDERS,getData(KEY_ORDERS).filter(o=>o.id!==id)); renderAdminAll(); } }
function renderOrderTable(){ const t=document.getElementById('orderTable'); if(!t)return; t.innerHTML=getData(KEY_ORDERS).map(o=>{ const items=o.items.map(i=>`${i.nama} x ${i.qty}`).join('<br>'); return `<tr><td>${o.nama}<br><small>${o.alamat}</small></td><td>${items}</td><td>${rupiah(o.total)}</td><td>${o.status}</td><td><button class="action-btn done" onclick="updateOrderStatus(${o.id},'Diproses')">Proses</button><button class="action-btn edit" onclick="updateOrderStatus(${o.id},'Selesai')">Selesai</button><button class="action-btn delete" onclick="deleteOrder(${o.id})">Hapus</button></td></tr>`; }).join(''); }
seedData(); showPage('clientPage');
