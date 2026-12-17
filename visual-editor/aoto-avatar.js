(() => {
  if (customElements.get('aoto-avatar')) return;
  class AotoAvatar extends HTMLElement {
    static get observedAttributes(){return ['name','size','src','wecom-avatar']}
    constructor(){super();this.attachShadow({mode:'open'})}
    connectedCallback(){this.render()}
    attributeChangedCallback(){if(this.isConnected)this.render()}
    render(){
      const size=Math.max(18,Math.min(120,Number(this.getAttribute('size'))||32));
      const name=(this.getAttribute('name')||'').trim();
      const src=(this.getAttribute('wecom-avatar')||this.getAttribute('src')||'').trim();
      this.shadowRoot.innerHTML='<style>:host{display:inline-flex;vertical-align:middle;flex:none;border-radius:50%;overflow:hidden;box-sizing:border-box;position:relative;align-items:center;justify-content:center;background:linear-gradient(145deg,#edf6ff,#cfdefe);color:#1557bc;box-shadow:inset 0 0 0 1px #1352a714,0 1px 3px #14346412;font-weight:600;line-height:1}img{position:absolute;width:100%;height:100%;inset:0;object-fit:cover;border-radius:inherit}</style>';
      this.style.width=this.style.height=size+'px';this.style.fontSize=Math.round(size*.44)+'px';
      if(name && name!=='案例资料维护') this.shadowRoot.append(Array.from(name)[0]);
      else this.shadowRoot.append(Object.assign(document.createElement('span'),{innerHTML:'<svg style="display:block;width:1.45em;height:1.45em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M4 21a8 7 0 0 1 16 0Z"/></svg>'}));
      if(!this.hasAttribute('aria-hidden')){this.setAttribute('role','img');this.setAttribute('aria-label',name||'头像')}
      if(src && /^(https?:|data:image\/|blob:|[./])/i.test(src)){
        const photo=new Image();photo.alt='';photo.referrerPolicy='no-referrer';photo.onerror=()=>photo.remove();photo.src=src;this.shadowRoot.append(photo);
      }
    }
  }
  customElements.define('aoto-avatar',AotoAvatar)
})();

window.ownerHTML=function(row){
  const name=row.maintainer || '未分配';
  const wrap=document.createElement('span'), avatar=document.createElement('aoto-avatar');
  wrap.className='aoto-owner';
  avatar.setAttribute('aria-hidden','true');
  avatar.setAttribute('size','26');
  avatar.setAttribute('name',name);
  avatar.setAttribute('wecom-avatar',row.wecomAvatarUrl || row.wecomAvatar || row.maintainerWecomAvatar || row.maintainerProfile?.wecomAvatarUrl || row.maintainerProfile?.wecom_avatar_url || '');
  avatar.setAttribute('src',row.avatarUrl || '');
  wrap.append(avatar, name);
  return wrap.outerHTML;
};
