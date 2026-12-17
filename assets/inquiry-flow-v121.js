window.mountInquiry=function(api){
  const host=document.getElementById('quote-flow'), lang=document.documentElement.lang;
  host.dataset.reviewBuild='121';
  const root=host.attachShadow({mode:'open'});
  const styles=document.createElement('style');
  styles.textContent=`
  #main.treated > :not(#quote-flow){display:none!important}
  #main:not(.treated) > #quote-flow{display:none!important}
  `;
  document.head.append(styles);
  root.innerHTML=`<style>:host{
  --wine:#6e1b2e; --wine-deep:#3a0b14; --cream:#f6ece0; --cream-dim:rgba(246,236,224,.62);
  --line:rgba(246,236,224,.22); --line-strong:rgba(246,236,224,.45);
  --display:'Bodoni Moda',Georgia,serif; --sans:'IBM Plex Sans',system-ui,sans-serif;
}
*{box-sizing:border-box}
:host{margin:0}
:host{display:block;
  background:radial-gradient(ellipse at 22% 24%, #551726, var(--wine-deep) 74%);
  color:var(--cream); font:400 16px/1.5 var(--sans);
  min-height:100vh; -webkit-font-smoothing:antialiased;
}
.wrap{max-width:1280px;margin:0 auto;padding:0 clamp(18px,4vw,40px)}
header.top{display:flex;align-items:center;justify-content:space-between;padding:18px 0 14px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:12px;font:400 26px/1.1 var(--display);letter-spacing:-.02em}
.brand .mark{width:26px;height:26px;border-radius:50%;background:var(--cream);opacity:.92}
.top-right{display:flex;align-items:center;gap:18px;font:500 11px/16px var(--sans);letter-spacing:.14em;text-transform:uppercase}
.top-right a{color:var(--cream);text-decoration:none;opacity:.8}
.ghost{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border:1px solid var(--line-strong);background:none;color:var(--cream);font:500 10px/14px var(--sans);letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
.ghost:hover{background:var(--cream);color:var(--wine)}

.flow{display:grid;grid-template-columns:minmax(240px,32%) 1fr;gap:clamp(28px,6vw,84px);padding:clamp(28px,5vw,64px) 0 72px}
.rail{position:sticky;top:var(--rail-offset,24px);align-self:start}
.steps{list-style:none;margin:0 0 26px;padding:0}
.steps li button{display:flex;gap:14px;align-items:baseline;padding:14px 0;border-bottom:1px solid var(--line);color:var(--cream-dim);font:500 11px/16px var(--sans);letter-spacing:.14em;text-transform:uppercase;text-decoration:none}
.steps li.on button{color:var(--cream);border-bottom-color:var(--cream)}
.rail .note{font:400 12px/18px var(--sans);color:var(--cream-dim);margin:0 0 18px}
.rail .studio{display:block;color:var(--cream);font:400 15px/1.4 var(--display);text-decoration:none;border-top:1px solid var(--line);padding-top:16px}
.rail .studio span{display:block;font:500 10px/14px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--cream-dim);margin-bottom:6px}

.step-caption{font:500 11px/16px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--cream-dim);margin:0 0 10px}
.screen{display:none}
.screen.on{display:block}
.q{scroll-margin-top:var(--rail-offset,90px);font:400 clamp(34px,4.6vw,58px)/1.08 var(--display);letter-spacing:-.03em;margin:0 0 12px}
.sub{color:var(--cream-dim);font-size:15px;line-height:1.6;margin:0 0 28px;max-width:52ch}

.choice{display:flex;align-items:center;gap:14px;width:100%;min-height:60px;padding:0 18px;margin:0 0 10px;background:none;border:1px solid var(--line);color:var(--cream);font:400 16px/1.4 var(--sans);text-align:start;cursor:pointer}
.choice:hover{border-color:var(--line-strong)}
.choice[aria-pressed=true]{border-color:var(--cream);background:rgba(246,236,224,.07)}
.choice .ico{width:20px;height:20px;border-radius:50%;border:1px solid var(--line-strong);flex:none}
.choice[aria-pressed=true] .ico{background:var(--cream);border-color:var(--cream)}
.choice .arrow{margin-inline-start:auto;opacity:.7}

.field{margin:0 0 16px}
label{display:block;font:500 10px/14px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--cream-dim);margin-bottom:7px}
input,select,textarea{width:100%;min-height:52px;background:transparent;border:1px solid var(--line);color:var(--cream);font:400 15px/1.4 var(--sans);padding:12px 14px;border-radius:0}
input::placeholder,textarea::placeholder{color:rgba(246,236,224,.4)}
select option{color:#2b0d13}
textarea{min-height:96px;resize:vertical}
:focus-visible{outline:2px solid var(--cream);outline-offset:2px}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.err{color:#f2b7a4;font-size:13px;margin:6px 0 0}

.drop{display:flex;align-items:center;gap:14px;min-height:64px;padding:0 16px;border:1px dashed var(--line-strong);color:var(--cream-dim);font-size:14px;cursor:pointer}
.drop input{display:none}
.drop b{color:var(--cream);font-weight:500}

.next{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:58px;margin-top:22px;padding:0 20px;background:var(--cream);color:var(--wine);border:0;font:500 11px/16px var(--sans);letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
.next[disabled]{opacity:.45;cursor:not-allowed}
.back{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:12px;background:none;border:0;color:var(--cream-dim);font:500 10px/14px var(--sans);letter-spacing:.16em;text-transform:uppercase;cursor:pointer}

.summary{border-top:1px solid var(--line);margin:0 0 24px}
.summary div{display:grid;grid-template-columns:180px 1fr;gap:18px;padding:14px 0;border-bottom:1px solid var(--line)}
.summary dt{font:500 10px/14px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--cream-dim);margin:0}
.summary dd{margin:0;font-size:15px}
.tiny{font-size:12px;line-height:18px;color:var(--cream-dim);margin-top:10px}
.code{margin-top:18px;padding:16px;border:1px solid var(--line-strong);font:500 14px/1.4 var(--sans);letter-spacing:.08em;display:none}
.code.on{display:block}
.mark-img{width:30px;height:auto;display:block;flex:none}
.consent{display:flex;gap:12px;align-items:flex-start;padding:14px;border:1px solid var(--line);margin:8px 0 0}
.consent input{width:20px;height:20px;min-height:0;margin:2px 0 0;flex:none;accent-color:#F2E7D8;cursor:pointer}
.code{margin-top:6px}
.consent span{font-size:13px;line-height:1.5;color:var(--cream-dim)}
.sticky{position:sticky;bottom:0;background:linear-gradient(180deg,rgba(71,15,26,0),var(--wine-deep) 32%);padding:16px 0 18px;margin-top:8px}
@media (max-width:860px){
  .flow{grid-template-columns:1fr;gap:22px}
  .flow:has([data-screen="1"].on){grid-template-columns:minmax(0,1fr);gap:16px;padding-top:16px}
  .flow:has([data-screen="1"].on) .rail{display:contents}
  .flow:has([data-screen="1"].on) :is(.note,.studio){order:2;margin:0}
  .flow:has([data-screen="1"].on) .steps{margin-bottom:0;min-width:0;gap:10px;justify-content:space-between}
  [data-screen="1"] .sub{margin-bottom:16px}
  [data-screen="1"] .field{margin:16px 0 10px!important}
  [data-screen="1"] .next{margin-top:12px}
  [data-screen="1"] .choice{min-height:52px}
  #picked{margin:8px 0 0}
  .rail{position:static}
  .steps{display:flex;margin-bottom:16px;overflow-x:auto;gap:16px;scrollbar-width:none}
  .steps li{flex:0 0 auto}
  .steps li button{border-bottom-width:2px;padding:10px 0;font-size:10px;white-space:nowrap}
  .steps li button b{display:none}
  .row2{grid-template-columns:1fr}
  .summary div{grid-template-columns:1fr;gap:4px}
  .sticky{position:static;background:var(--wine-deep);border-top:1px solid var(--line);margin-top:20px;padding:18px 0 6px}
  .sticky .consent{margin-top:0}
  .q{font-size:34px}
}

  :host-context([lang=ar]) .q{font-family:'Amiri',serif}
  .flow>*{min-width:0}
  dd,.tiny,.code{overflow-wrap:anywhere}
  :host-context([dir=rtl]) .arrow{transform:scaleX(-1)}

  [hidden]{display:none!important}
  .steps li button{width:100%;text-align:start;background:none;border:0;border-bottom:1px solid var(--line);cursor:pointer;min-height:44px}
  .steps li.on button{border-bottom-color:var(--cream)}
  .steps li button:hover{color:var(--cream)}
  .steps li button[aria-current=step]{color:var(--cream)}
  .screen:not([data-screen="1"]) .q{line-height:1.12;letter-spacing:-.02em;margin-bottom:12px}
  .screen:not([data-screen="1"]) .sub{font-size:16px;color:var(--cream);opacity:.84;max-width:58ch}
  .step-group,.review-group{margin-block:0 24px;border-top:1px solid var(--line-strong);padding-top:20px}
  .step-group h2,.review-head h2{font:400 25px/1.25 var(--display);margin:0 0 8px}
  :host-context([lang=ar]) :is(.step-group h2,.review-head h2){font-family:'Amiri',serif}
  .hint{font:400 14px/1.55 var(--sans);color:var(--cream-dim);margin:0 0 16px}
  .screen:not([data-screen="1"]) label{font-size:14px;line-height:1.45;letter-spacing:0;text-transform:none;color:var(--cream)}
  .screen:not([data-screen="1"]) :is(input,textarea){font-size:16px;border-radius:5px;min-width:0;background:rgba(246,236,224,.04);border-color:var(--line-strong)}
  :host-context([lang=ar]) .flow:has(.screen.on:not([data-screen="1"])){--sans:"IBM Plex Sans Arabic",system-ui,sans-serif}
  .screen:not([data-screen="1"]) .field{min-width:0}
  .row2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .quantity-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:20px}
  .quantity-modes button{min-height:48px;border:1px solid var(--line-strong);background:transparent;color:var(--cream);font:500 14px/1.3 var(--sans);padding:8px;border-radius:5px;cursor:pointer}
  .quantity-modes button[aria-pressed=true]{background:var(--cream);color:var(--wine-deep);border-color:var(--cream)}
  .set-amount-row{display:grid;grid-template-columns:minmax(0,1fr) 140px;gap:14px;align-items:center;margin-bottom:12px}
  .set-amount-row label{margin:0}
  .review-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
  .review-head h2{margin:0}
  .edit{min-height:44px;color:var(--cream);border:0;padding:0 6px;font:500 14px/1.4 var(--sans);background:none;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
  .summary{margin:0;border:0}
  .summary div{grid-template-columns:minmax(100px,30%) minmax(0,1fr);gap:12px;padding:12px 0}
  .summary dt{font:500 13px/1.45 var(--sans);letter-spacing:0;text-transform:none;color:var(--cream-dim)}
  #sumSetDetails details{border-bottom:1px solid var(--line)}
  #sumSetDetails summary{cursor:pointer;min-height:44px;padding:12px 0;font-size:14px;color:var(--cream)}
  #sumSetDetails p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.6;color:var(--cream-dim);margin:0 0 14px}
  .summary dd{font-size:16px;white-space:pre-wrap}
  .amount-row{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:12px 0}
  .amount-row strong{font-weight:500;text-align:end}
  .screen:not([data-screen="1"]) .next{border-radius:6px;letter-spacing:.04em;font-size:14px;justify-content:center;gap:12px}
  .screen:not([data-screen="1"]) .back{font-size:14px;letter-spacing:0;color:var(--cream);text-transform:none}
  .screen:not([data-screen="1"]) .drop{min-height:70px;border-radius:5px}
  .screen:not([data-screen="1"]) .consent{align-items:center;border-radius:5px}
  .screen:not([data-screen="1"]) .consent input{min-height:20px}
  .screen:not([data-screen="1"]) .consent span{font-size:14px;color:var(--cream)}
  .consent-required{font:500 14px/1.45 var(--sans);color:var(--cream);margin:0 0 8px}
  .consent-block[data-invalid] .consent{border:2px solid #ffd1b9;background:rgba(255,209,185,.08)}
  .consent-block[data-invalid] #consent2:focus{outline:2px solid var(--cream);outline-offset:3px}
  .consent-error{color:#fff0e3;background:rgba(255,209,185,.13);border-inline-start:3px solid #ffd1b9;padding:12px 14px;font:500 15px/1.5 var(--sans);margin:8px 0 0}
  .review-fixes{display:flex;gap:16px;flex-wrap:wrap;margin-block:4px 10px}
  .consent-error[hidden]{display:none!important}
  .sticky{position:static;background:none;border-top:1px solid var(--line-strong);padding:18px 0 0}
  @media(max-width:860px){
    .flow:has(.screen.on:not([data-screen="1"])){grid-template-columns:minmax(0,1fr);gap:16px;padding-top:16px}
    .flow:has(.screen.on:not([data-screen="1"])) .rail{display:contents}
    .flow:has(.screen.on:not([data-screen="1"])) :is(.note,.studio){order:2;margin:0}
    .flow:has(.screen.on:not([data-screen="1"])) .steps{margin:0;gap:6px;justify-content:space-between}
    .flow:has(.screen.on:not([data-screen="1"])) .steps li button{font-size:11px;letter-spacing:.04em}
    .screen:not([data-screen="1"]) .row2{grid-template-columns:minmax(0,1fr);gap:0}
    .quantity-modes{grid-template-columns:1fr}
    .set-amount-row{grid-template-columns:minmax(0,1fr) minmax(90px,36%)}
    .summary div{grid-template-columns:minmax(0,1fr);gap:5px}
    .step-group,.review-group{margin-bottom:20px}
  }

  .choice{gap:13px;border:0;border-bottom:1px solid var(--line);margin:0;padding-inline:2px}
  .choice[aria-pressed="true"]{background:none}
  .choice[aria-pressed="true"] .ico{box-shadow:inset 0 0 0 4px var(--wine-deep)}
  .choice .arrow{display:none}
  .choice:first-of-type{border-top:1px solid var(--line)}
  #extras{border-bottom:1px solid var(--line)}
  #extras[open]{padding-block-end:15px}
  #extras summary{cursor:pointer;display:flex;min-height:52px;justify-content:space-between;align-items:center;list-style:none;font:500 1rem/1.5 var(--sans)}
  #extras summary::-webkit-details-marker{display:none}
  #extras summary:after{content:'+';font:400 24px var(--sans)}
  #extras[open] summary:after{content:'−'}
  #extras[open] .field{margin-top:4px!important}
  #addPiece{min-height:44px}
  #picked{margin-block:22px 0;text-align:start}
  #picked:empty{display:none}
  .gift-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:14px;border-bottom:1px solid var(--line);padding:14px 0}
  .gift-row:has(img){grid-template-columns:62px minmax(0,1fr) auto}
  .gift-row img{width:62px;aspect-ratio:4/5;object-fit:cover;display:block}
  .gift-row b,.gift-row small,.gift-row span,.count-help{display:block;overflow-wrap:anywhere;color:var(--cream-dim);line-height:1.5}
  .gift-row b{font-size:1.06rem;color:var(--cream);font-weight:500}
  .gift-row span,.count-help{font-size:.9rem}
  .gift-row small{font-size:.8125rem;letter-spacing:.05em}
  .gift-row button,.gift-choice button{font:500 .875rem/1.4 var(--sans);text-decoration:underline;text-underline-offset:4px;min-height:44px;min-width:44px;background:transparent;border:0;color:var(--cream);cursor:pointer;padding:0}
  .gift-choice{display:flex;align-items:center;gap:14px;flex-wrap:wrap;grid-column:1/-1;color:var(--cream)}
  .gift-choice span{flex:1 1 180px}
  .set-amount-row{padding-block:12px;border-bottom:1px solid var(--line)}
  .set-amount-row label{font-size:1rem;line-height:1.45;letter-spacing:0;text-transform:none;overflow-wrap:anywhere}
  .count-help{margin-top:4px}
  .steps li button{min-height:44px}
  .steps button:focus-visible{outline-offset:-2px}
  .steps button[aria-current=step]{color:var(--cream)}
  .note,.tiny,.consent span,.back{font-size:.9rem;line-height:1.55}
  @media(max-width:860px){
    .flow .steps li button,.flow:has(.screen.on:not([data-screen="1"])) .steps li button{font-size:.82rem;letter-spacing:.02em;padding-inline:4px}
    .flow .steps{scroll-padding-inline:10px}
    .flow .steps li button:lang(ar){font-size:1rem;letter-spacing:0}
    .gift-row:has(img){grid-template-columns:48px minmax(0,1fr) auto;gap:10px}
    .gift-row img{width:48px}
    .gift-row small:lang(ar){letter-spacing:0}
  }
  @media(max-width:860px){
    .flow:has(.screen.on) .rail .steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;overflow:visible;min-width:0}
    .flow .rail .steps li{min-width:0}
    .flow:has(.screen.on) .rail .steps li button{display:grid;place-items:center;gap:0;padding:4px 0;width:100%;height:100%;min-height:48px;
      font-size:.825rem;letter-spacing:0;text-align:center;line-height:1.24;white-space:normal;text-transform:none;overflow-wrap:normal}
    .flow .rail .steps li button span{min-width:0;text-wrap:balance}
    .flow:has(.screen.on) .rail .steps li button:lang(ar){font-size:.95rem;line-height:1.48}
  }
  @media(max-width:27rem){
    .flow:has(.screen.on) .rail .steps{grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 14px}
  }
  .flow #consentBlock{scroll-margin-block:100px 24px}
  .flow #consentBlock:focus-within{outline:2px solid var(--cream);outline-offset:4px}
  @media(max-width:27rem){
   .flow:has(.screen.on) .rail .steps li button{display:flex;align-items:center;justify-content:flex-start;gap:10px;padding-inline:6px;text-align:start}
   .flow .rail .steps li button span{overflow-wrap:anywhere}
  }
  .flow #consentBlock .consent{min-block-size:44px;align-items:start;cursor:pointer}
  .flow #consent2{inline-size:21px;block-size:21px;flex-shrink:0;accent-color:#7c2941;appearance:auto;touch-action:manipulation}
  /* A writing surface beside the changing gift preview. */
  :host{
   --cream:#29121a;--cream-dim:#654950;--wine:#711b34;--wine-deep:#fcf8f1;
   --line:#d6c5b7;--line-strong:#aa887a;--display:var(--h-serif);--sans:var(--h-sans);
   background:var(--wine-deep);color:var(--cream);min-height:74vh;
  }
  .flow{grid-template-columns:minmax(240px,34%) minmax(0,1fr);gap:clamp(36px,7vw,112px);padding-block:48px 72px}
  .wrap{max-width:1240px;padding-inline:var(--inset)}
  .rail{top:24px}
  .rail:before{content:'';display:block;aspect-ratio:1.95;background:url('/assets/atelier-480.webp') center 43%/cover;margin-bottom:16px}
  .flow:has([data-choice=corporate][aria-pressed=true]) .rail:before{background-image:url('/assets/desk-480.webp')}
  .flow:has([data-choice=celebrations][aria-pressed=true]) .rail:before{background-image:url('/assets/tray-480.webp')}
  .flow:has(.screen.on) .steps li button,.flow .step-caption,.flow .rail .note,.flow .tiny{
   text-transform:none;letter-spacing:0;color:var(--cream-dim);font:400 var(--label)/1.5 var(--sans)}
  .flow:has(.screen.on) .steps li button{align-items:center;padding:8px 0;min-height:52px;font-size:var(--copy)}
  .flow .steps b{font-weight:500;font-size:var(--label);display:grid;place-items:center;min-width:32px;height:32px;border:1px solid var(--line);border-radius:50%;color:var(--wine)}
  .flow:has(.screen.on) .steps li.on button{color:var(--wine);font-weight:600;border-color:var(--wine)}
  .steps li.on b{background:var(--wine);color:white;border-color:var(--wine)}
  .rail .studio{padding-block:16px;min-height:48px;text-decoration:underline;text-underline-offset:4px}
  .rail .studio span{display:inline;font:500 var(--label)/1.5 var(--sans);letter-spacing:0;text-transform:none;color:var(--wine)}
  .rail .studio span:first-child{display:none}
  .flow .step-caption{margin:0 0 8px;color:var(--wine);font-weight:500}
  .flow .screen .q{font:400 var(--display-size)/var(--line-height,1.18) var(--display);text-wrap:balance;letter-spacing:var(--tracking);margin:0 0 16px;color:var(--cream)}
  .flow .screen .q:lang(ar){line-height:1.45}
  .flow .screen .q:focus{outline:none}
  .flow .screen .sub{font:400 var(--copy)/1.55 var(--sans);color:var(--cream-dim);margin:0 0 24px;max-width:50ch;opacity:1}
  .flow .choice{padding:10px 12px;min-height:80px;gap:16px;border:1px solid var(--line);background:#fffdfa;margin:0 0 8px;color:var(--cream);font-weight:500;text-align:start;border-radius:2px}
  .flow .choice:disabled{opacity:.58;cursor:not-allowed}
  .choice::before{content:'';display:block;width:72px;height:58px;background:center/cover;flex:none}
  .choice[data-choice=celebrations]::before{background-image:url('/assets/tray-360.webp')}
  .choice[data-choice=corporate]::before{background-image:url('/assets/concept-set-executive-176.webp')}
  .choice[data-choice=both]::before{background-image:url('/assets/giving-480.webp')}
  .flow .choice[aria-pressed=true]{border-color:var(--wine);background:#f7ece5}
  .choice .ico{order:3;margin-inline-start:auto}
  .choice[aria-pressed=true] .ico{box-shadow:none;display:grid;place-items:center;background:var(--wine);border-color:var(--wine)}
  .choice[aria-pressed=true] .ico::after{content:'';width:9px;height:5px;border-left:2px solid white;border-bottom:2px solid white;transform:rotate(-45deg) translateY(-1px)}
  .flow .choice:hover,.screen .quantity-modes button:hover{border-color:var(--wine)}
  .flow .screen :is(label,.hint,.tiny,.summary dt,.consent span,#sumSetDetails p,.count-help,.gift-row small){
   color:var(--cream-dim);font:400 var(--label)/1.55 var(--sans);text-transform:none;letter-spacing:0}
  .flow .screen label{font-weight:500;color:var(--cream)}
  .flow .screen :is(input:not([type=file],[type=checkbox]),textarea,select){
   min-width:0;min-height:48px;border:1px solid var(--line-strong);border-radius:2px;color-scheme:light;
   font:400 var(--copy)/1.45 var(--sans);background:#fffefa;padding:12px 14px;color:var(--cream)}
  .flow .screen :is(input,textarea)::placeholder{color:#785d60}
  .flow .screen textarea{min-height:112px}
  .flow .screen .field{margin:0 0 16px;min-width:0}
  .flow .screen :is(.next,.back,.ghost,.edit,.quantity-modes button){
   font:500 var(--copy)/1.45 var(--sans);text-transform:none;letter-spacing:0;min-height:48px;border-radius:40px;white-space:normal}
  .flow .screen .next{background:var(--wine);color:white;padding:12px 20px;justify-content:center;margin-top:20px}
  .flow .screen .next:hover,.flow .ghost:hover{background:var(--cream);color:white}
  .flow .screen :is(.back,.edit){padding:8px 0;color:var(--wine);text-decoration:underline;text-underline-offset:4px}
  .flow .screen .quantity-modes button{font-size:var(--label);padding:8px 12px}
  .flow .screen .quantity-modes button[aria-pressed=true]{background:var(--wine);border-color:var(--wine);color:white}
  .flow .screen .step-group,.review-group{border-top:1px solid var(--line)}
  .flow .screen .drop{background:#f5ebde;border:1px dashed #927065;border-radius:2px;padding:16px}
  .flow .screen .drop:before{content:'+';font-size:var(--item);color:var(--wine)}
  .flow .screen .consent{border-radius:2px;background:#fffdfa;padding:16px}
  .flow .screen .err{color:#8f1131;font-size:var(--copy)}
  .flow .screen .consent-block[data-invalid] .consent,.flow .screen .consent-error{border-color:#8f1131}
  .flow .screen .consent-error{color:#8f1131;background:#f9e4e1}
  .flow #consentBlock:focus-within{outline-color:var(--wine)}
  .flow .screen .step-group h2,.flow .screen .review-head h2{font:400 var(--item)/1.35 var(--display)}
  #picked{font-size:var(--label);color:var(--cream-dim);margin-top:16px}
  .review-group .summary dd{min-width:0}
  .flow .gift-row small{letter-spacing:0}
  @media(max-width:860px){
   .flow:has(.screen.on){grid-template-columns:minmax(0,1fr);gap:24px;padding:24px 0 48px}
   .flow .rail:before{display:none}
   .flow:has(.screen.on) .rail .steps{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0}
   .flow:has(.screen.on) .rail .steps li button{display:flex;justify-content:center;align-items:center;gap:4px;padding:6px 0;min-height:48px;font-size:var(--label);line-height:1.35}
   .flow .rail .steps button b{display:none}
   .flow .choice{min-height:68px;padding:8px;gap:12px}
   .flow .choice:before{width:58px;height:48px}
   .flow .screen .quantity-modes button{padding:8px 4px;border-radius:2px}
   .flow .screen .q{font-size:var(--heading)}
   .flow .screen .field{margin-bottom:12px}
   .flow .screen .row2{grid-template-columns:100%;gap:0}
   .flow .screen .set-amount-row{grid-template-columns:1fr 96px}
  }
  @media(max-width:369px){.flow:has(.screen.on) .rail .steps{grid-template-columns:1fr 1fr}}
  @media(prefers-reduced-motion:no-preference){
   .screen.on{animation:turn-page .31s cubic-bezier(.2,.65,.2,1);transform-origin:center top}
   @keyframes turn-page{from{opacity:.68;transform:perspective(900px) rotateX(-3deg) translateY(6px)}}
  }
  </style>
<div class="wrap">
  

  <div class="flow">
    <aside class="rail">
      <ol class="steps" id="steps">
        <li class="on"><button type="button"><b aria-hidden="true">01</b><span data-t="s1">Your gifts</span></button></li>
        <li><button type="button"><b aria-hidden="true">02</b><span data-t="s2">Quantities</span></button></li>
        <li><button type="button"><b aria-hidden="true">03</b><span data-t="s3">Contact details</span></button></li>
        <li><button type="button"><b aria-hidden="true">04</b><span data-t="s4">Review</span></button></li>
      </ol>
      <p class="note" id="draftNote" data-t="draft">Your draft is saved in this tab.</p>
      <a class="studio" href="#studio"><span data-t="studio">3D Studio</span><span data-t="studio2">Design a set in 3D</span></a>
    </aside>

    <main>
      <p class="step-caption" id="stepCaption"></p>
      <section class="screen on" data-screen="1">
        <h1 class="q" data-t="q1">Who is it for?</h1>
        <p class="sub" data-t="sub1">Choose a recipient. Add a gift below or describe your idea in the contact step.</p>
        <button class="choice" type="button" data-choice="celebrations" aria-pressed="false"><span class="ico"></span><span data-t="c1">A celebration</span></button>
        <button class="choice" type="button" data-choice="corporate" aria-pressed="false"><span class="ico"></span><span data-t="c2">A company</span></button>
        <button class="choice" type="button" data-choice="both" aria-pressed="false"><span class="ico"></span><span data-t="c3">Both</span></button>
        <div id="picked" data-t="picked" aria-live="polite">No pieces yet.</div>
        <details id="extras"><summary></summary>
        <div class="field" style="margin-top:26px">
          <label data-t="lpiece">Add a piece</label>
          <select id="piece"></select>
        </div>
        <button class="ghost" type="button" id="addPiece" data-t="addpiece">Add piece</button></details>

        <button class="next" type="button" data-go="2"><span data-t="next">Continue</span></button>
      </section>

      <section class="screen" data-screen="2">
        <h1 class="q" data-t="q2">How many packs?</h1>
        <p class="sub" data-t="sub2">A pack is one complete set. Quantities are confirmed with your quote.</p>
        <div id="setQuantities" class="step-group" hidden><h2 data-t="setqty">Your sets</h2><p class="hint" data-t="sethint">Enter how many of each complete set you need, or leave blank to confirm later.</p><div id="setRows"></div></div>
        <div class="step-group" id="looseQuantity">
          <h2 data-t="amount">Quantity</h2>
          <p class="hint" data-t="qtyhint">Choose an exact number, an estimated range, or leave the quantity blank to confirm later.</p>
          <div class="quantity-modes" role="group" aria-label="Quantity">
            <button type="button" data-mode="exact" data-t="exact">Exact number</button>
            <button type="button" data-mode="range" data-t="range">Estimated range</button>
            <button type="button" data-mode="unknown" data-t="unknown">Not sure yet</button>
          </div>
          <div class="field" id="exactField"><label data-t="lpacks">Number of packs</label><input id="packs" type="number" min="1" max="1000000" step="1" value="1" inputmode="numeric"></div>
          <div class="row2" id="rangeFields" hidden>
            <div class="field"><label data-t="lfrom">From</label><input type="number" min="1" max="1000000" step="1" inputmode="numeric"></div>
            <div class="field"><label data-t="lto">To</label><input type="number" min="1" max="1000000" step="1" inputmode="numeric"></div>
          </div>
          <p class="hint" id="unknownHint" hidden data-t="unknownnote">We’ll confirm the quantity with you in the quote.</p>
        </div>
        <p class="hint" data-t="pricing">Pricing depends on quantity, contents, packaging and personalisation. Availability and timing are confirmed in your quote.</p>
        <button class="next" type="button" data-go="3"><span data-t="next">Continue</span></button>
        <button class="back" type="button" data-go="1"><span data-t="back">Back</span></button>
      </section>

      <section class="screen" data-screen="3">
        <h1 class="q" data-t="q3">Where do we send the quote?</h1>
        <p class="sub" data-t="sub3">Tell us how to reach you. No account or payment is needed.</p>
        <div class="step-group"><h2 data-t="contactHeading">Contact details</h2><div class="row2">
          <div class="field"><label data-t="lname">Your name</label><input id="name" type="text" autocomplete="name" aria-required="true"></div>
          <div class="field"><label data-t="lcontact">Email or phone</label><input id="contact" type="text" autocomplete="on" aria-required="true" dir="auto"></div>
        </div>
        <div class="field"><label data-t="lcompany">Company · required for corporate requests</label><input type="text" autocomplete="organization"></div></div>
        <div class="step-group"><h2 data-t="detailsHeading">Gift details</h2><p class="hint" data-t="optional">Optional · share what you know so far.</p>
        <div class="row2">
          <div class="field"><label data-t="ldate">Target date</label><input type="date"></div>
          <div class="field"><label data-t="locc">Occasion</label><input type="text"></div>
        </div>
        <div class="field"><label data-t="lnotes">Names, colours, logo or notes</label><textarea></textarea></div>
        <div class="field">
          <label data-t="lart">Logo or reference photos (optional)</label>
          <label class="drop"><input type="file" id="file" multiple><span><b data-t="choose">Choose files</b> <span data-t="ornone">or drop up to five images here</span></span></label>
          <p class="tiny" id="fileName" data-t="nofile">No files attached.</p>
        </div></div>
        <button class="next" type="button" data-go="4"><span data-t="review">Review quote request</span></button>
        <button class="back" type="button" data-go="2"><span data-t="back">Back</span></button>
      </section>

      <section class="screen" data-screen="4">
        <h1 class="q" data-t="q4">Review your request</h1>
        <p class="sub" data-t="sub4">Check your pieces, quantities and details before sending. No payment is taken.</p>
        <div class="review-group"><div class="review-head"><h2 data-t="s1">Your gifts</h2><button type="button" class="edit" data-go="1" data-t="edit">Edit</button></div>
          <dl class="summary"><div><dt data-t="sfor">For</dt><dd id="sumFor">—</dd></div><div><dt data-t="spieces">Pieces</dt><dd id="sumPieces">—</dd></div></dl><div id="sumSetDetails"></div>
        </div>
        <div class="review-group"><div class="review-head"><h2 data-t="s2">Quantities</h2><button type="button" class="edit" data-go="2" data-t="edit">Edit</button></div><div id="sumQuantities"></div></div>
        <div class="review-group"><div class="review-head"><h2 data-t="s3">Contact details</h2><button type="button" class="edit" data-go="3" data-t="edit">Edit</button></div>
          <dl class="summary"><div><dt data-t="scontact">Contact</dt><dd id="sumContact" dir="auto">—</dd></div><div><dt data-t="company">Company</dt><dd id="sumCompany" dir="auto">—</dd></div><div><dt data-t="ldate">Target date</dt><dd id="sumDate" dir="auto">—</dd></div><div><dt data-t="locc">Occasion</dt><dd id="sumOccasion" dir="auto">—</dd></div><div><dt data-t="lnotes">Names, colours, logo or notes</dt><dd id="sumNotes" dir="auto">—</dd></div><div><dt data-t="sfiles">Files</dt><dd id="sumFiles" dir="auto">—</dd></div></dl>
        </div>
        <div class="sticky">
          <div class="consent-block" id="consentBlock">
            <p class="consent-required" id="consentRequirement" data-t="consentRequired">Required to send your request</p>
            <label class="consent"><input type="checkbox" id="consent2" aria-required="true" tabindex="0" aria-errormessage="sendErr" aria-describedby="consentRequirement sendErr"><span data-t="consent">I agree that Papillon may use these details and files to prepare my quote.</span></label>
            <p class="err consent-error" id="sendErr" role="alert" aria-live="assertive" aria-atomic="true" hidden></p>
          </div>
          <button class="next" type="button" id="send"><span data-t="send">Send quote request</span></button>
        </div>
        <button class="back" type="button" data-go="3"><span data-t="back">Back</span></button>
      </section>
    </main>
  </div>
</div>

`;
  let current=1;
  var AR = {
    s1:'هداياك', s2:'الكميات', s3:'بيانات التواصل', s4:'المراجعة',
    draft:'تُحفظ مسودتك في علامة التبويب هذه.',
    studio:'استوديو ثلاثي الأبعاد', studio2:'صمّم طقماً بالكامل',
    q1:'لمن الهدية؟', sub1:'اختر لمن الهدية. أضف قطعة هنا أو صف فكرتك في خطوة بيانات التواصل.',
    c1:'لمناسبة', c2:'لشركة', c3:'الاثنان',
    lpiece:'أضف قطعة', addpiece:'أضف القطعة', picked:'لا توجد قطع بعد.',
    q2:'كم عدد العلب؟', sub2:'العلبة طقم كامل. نؤكد الكميات مع عرض السعر.',
    lpacks:'عدد العلب', lfrom:'من', lto:'إلى', qtynote:'اترك النطاق فارغاً إن كنت تعرف الرقم.',
    q3:'إلى أين نرسل عرض السعر؟', sub3:'أخبرنا كيف نتواصل معك. لا تحتاج إلى حساب أو دفع.',
    lname:'اسمك', lcontact:'البريد أو الهاتف', lcompany:'الشركة · مطلوبة لأطقم الشركات',
    ldate:'التاريخ المطلوب', locc:'المناسبة', lnotes:'الأسماء والألوان والشعار أو ملاحظات',
    lart:'الشعار أو صور مرجعية (اختياري)', choose:'اختر الملفات', ornone:'أو أفلت حتى خمس صور هنا', nofile:'لا توجد ملفات مرفقة.',
    consent:'أوافق أن تستخدم بابيون هذه البيانات والملفات لإعداد عرض السعر.',
    consentRequired:'الموافقة مطلوبة لإرسال طلبك', consentErr:'يرجى الموافقة على مشاركة البيانات والملفات قبل إرسال طلب عرض السعر.',
    review:'راجع طلب عرض السعر', q4:'مراجعة الطلب', sub4:'راجع القطع والكميات والتفاصيل قبل الإرسال. لا يتم تحصيل أي مبلغ.',
    sfor:'لمن', spieces:'القطع', spacks:'العلب', scontact:'التواصل', sfiles:'الملفات',
    send:'أرسل طلب عرض السعر', codeLabel:'رمز المتابعة الخاص بك',
    codeNote:'احتفظ به. هو الطريق الوحيد لقراءة ردّنا، ويظهر مرة واحدة.',
    setqty:'أطقمك', sethint:'أدخل عدد الأطقم الكاملة المطلوبة لكل طقم، أو اترك الحقل فارغًا للتأكيد لاحقًا.',
    amount:'الكمية', qtyhint:'اختر عددًا محددًا أو نطاقًا تقديريًا، أو اترك الكمية فارغة للتأكيد لاحقًا.',
    exact:'عدد محدد', range:'نطاق تقديري', unknown:'لم أحدد بعد', unknownnote:'سنؤكد الكمية معك في عرض السعر.',
    pricing:'يعتمد السعر على الكمية والمحتويات والتغليف والتخصيص. نؤكد التوافر والموعد في عرض السعر.',
    contactHeading:'بيانات التواصل', detailsHeading:'تفاصيل الهدية', optional:'اختياري · شارك التفاصيل المتاحة لديك.',
    edit:'تعديل', company:'الشركة',
    next:'متابعة', back:'رجوع'
  };
  const recipientNote=document.createElement('p')
  recipientNote.className='hint'
  recipientNote.textContent=lang==='ar'?'حدّد الكمية في الخطوة التالية، ثم أضف التاريخ والشعار في بيانات التواصل.':'Next, choose a quantity. You can add your deadline and logo with your contact details.'
  root.querySelector('[data-choice=both]').after(recipientNote)
  root.querySelectorAll('[data-t]').forEach(function(el){
    var k=el.getAttribute('data-t');
    if(lang==='ar' && AR[k]) el.textContent=AR[k];
  });

  var state = {for:'', pieces:[], packs:1, name:'', contact:'', files:[], draft:null};
  function show(n){
    placeReference(n);
    root.querySelectorAll('.screen').forEach(function(s){ s.classList.toggle('on', s.getAttribute('data-screen')===String(n)); });
    root.querySelectorAll('.steps li').forEach(function(li,i){
      li.classList.toggle('on', i===n-1);
      const link=li.querySelector('button');
      if(i===n-1)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');
    });
    const label=root.querySelector('.steps .on span').textContent;
    root.getElementById('stepCaption').textContent=lang==='ar'?('الخطوة '+n+' من 4 · '+label):('Step '+n+' of 4 · '+label);
    if(n===1)selection()
    if(n===2)renderSetQuantities()
    const rail=q('.steps'),step=rail.querySelector('.on')
    if(rail.scrollWidth>rail.clientWidth){
      const r=rail.getBoundingClientRect(),b=step.getBoundingClientRect()
      rail.scrollBy({left:b.left+b.width/2-r.left-r.width/2,behavior:'instant'})
    }
    if(n===4) fillSummary();
    window.scrollTo(0,0);current=n;root.querySelector(".steps .on").scrollIntoView({block:"nearest",inline:"nearest"});
  }
  function fillSummary(){
    root.getElementById('sumFor').textContent = state.for || '—';
    root.getElementById('sumPieces').textContent = state.pieces.length? state.pieces.join(', ') : '—';
    const d=state.draft||{},target=root.getElementById('sumQuantities');
    const setDetails=root.getElementById('sumSetDetails');setDetails.replaceChildren();
    for(const [i,p] of (d.packs||[]).entries()){
      const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
      summary.textContent=p.name+' · '+(lang==='ar'?'تفاصيل الطقم':'Set details');
      body.textContent=window.describePack(p,i).split('\n').slice(1).join('\n');
      body.dir='auto';details.append(summary,body);setDetails.append(details);
    }
    target.replaceChildren();
    const quantityRow=(label,value)=>{const row=document.createElement('div');row.className='amount-row';const name=document.createElement('span'),amount=document.createElement('strong');name.textContent=label;amount.textContent=value;row.append(name,amount);target.append(row)};
    const pending=lang==='ar'?'للتأكيد لاحقًا':'To confirm';
    for(const p of d.packs||[])quantityRow(p.name,p.qty||pending);
    if(d.lines?.length||!d.packs?.length)quantityRow(lang==='ar'?'علب القطع المنفردة':'Packs of individual pieces',d.mode==='range'?d.low+'–'+d.high:d.mode==='exact'?d.quantity:pending);
    for(const [key,id] of [['company','sumCompany'],['date','sumDate'],['occasion','sumOccasion'],['notes','sumNotes']]){
      const el=root.getElementById(id);el.textContent=d[key]||'—';el.parentElement.hidden=!d[key];
    }
    root.getElementById('sumContact').textContent = [state.name, state.contact].filter(Boolean).join(' · ') || '—';
    root.getElementById('sumFiles').textContent = state.files.length? state.files.join(', ') : '—';
  }

  const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const main=host.parentElement, header=document.querySelector('header.header');
  const offset=()=>host.style.setProperty('--rail-offset', (header.offsetHeight+24)+'px');
  new ResizeObserver(offset).observe(header);
  const blank=q('#picked').textContent,empty=q('#fileName').textContent;
  const choices=all('[data-choice]');
  const fields=['quantity','low','high','name','contact','company','date','occasion','notes'];
  const inputs=all('.field input:not([type=file]),textarea');
  const emit=(el,type='input')=>el.dispatchEvent(new Event(type,{bubbles:true}));
  const set=(key,v,type)=>{
    const el=api.field(key);
    if(el.value!==v){el.value=v;emit(el,type)}
  };
  let quantityMode='exact';
  function effectiveQuantityMode(){
    if(quantityMode==='exact'&&!inputs[0].value&&!inputs[0].validity.badInput)return 'unknown';
    if(quantityMode==='range'&&inputs.slice(1,3).every(el=>!el.value&&!el.validity.badInput))return 'unknown';
    return quantityMode;
  }
  function quantities(){set('mode',effectiveQuantityMode(),'change');api.remember()}
  function selectMode(mode){
    quantityMode=mode;
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    q('#exactField').hidden=mode!=='exact';
    q('#rangeFields').hidden=mode!=='range';
    q('#unknownHint').hidden=mode!=='unknown';
    quantities();
  }
  q('.quantity-modes').setAttribute('aria-label',lang==='ar'?'الكمية':'Quantity');
  all('[data-mode]').forEach(b=>b.onclick=()=>selectMode(b.dataset.mode));
  function renderSetQuantities(){
    const sets=api.setQuantities(),container=q('#setRows');
    q('#setQuantities').hidden=!sets.length;
    q('#looseQuantity').hidden=sets.length>0&&!api.hasLoose();
    container.replaceChildren();
    for(const [i,p] of sets.entries()){
      const row=document.createElement('div');row.className='set-amount-row';
      const label=document.createElement('label');label.textContent=p.name;label.htmlFor='qty-set-'+i;
      const input=document.createElement('input');input.type='number';input.min='1';input.max='1000000';input.step='1';input.inputMode='numeric';input.id=label.htmlFor;input.value=p.qty||'';input.placeholder=lang==='ar'?'لاحقًا':'To confirm';
      const help=document.createElement('span');help.className='count-help'
      const total=()=>{
       const n=Number(input.value),fmt=x=>x.toLocaleString(lang==='ar'?'ar-EG':'en-GB')
       help.textContent=(lang==='ar'?'القطع في كل طقم · ':'Pieces per set · ')+fmt(p.units)
       if(Number.isInteger(n)&&n>0&&n<=1000000)help.textContent+=(lang==='ar'?' · الإجمالي ':' · Total ')+fmt(p.units*n)
      }
      input.oninput=()=>{input.setCustomValidity('');api.updateSetQuantity(i,input.value);total()}
      label.append(help);total()
      row.append(label,input);container.append(row);
    }
  }
  inputs.forEach((el,i)=>{
    const key=fields[i],native=api.field(key);
    el.id ||= key;
    el.closest('.field').querySelector('label').htmlFor=el.id;
    if(native.maxLength>0)el.maxLength=native.maxLength;
    el.oninput=()=>{
      set(key,key==='date'?el.value.split('-').reverse().join('/'):el.value);
      if(i<3)quantities();
      el.setCustomValidity('');
    };
  });
  function removals(target,buttons,refresh){
    for(const b of buttons){
      const remove=document.createElement('button');
      remove.type='button';remove.className='back';remove.textContent=b.textContent;
      remove.setAttribute('aria-label',b.getAttribute('aria-label')||b.textContent);
      remove.onclick=()=>{b.click();refresh()};
      target.append(remove);
    }
  }
  function selection(){
    state.pieces=api.pieces();
    const picked=q('#picked'),entries=api.quoteItems()
    const say=(en,ar)=>lang==='ar'?ar:en
    const extras=q('#extras'),sets=entries.some(e=>e.group)
    extras.querySelector('summary').textContent=sets?say('Add a separate piece','إضافة قطعة منفردة'):say('Choose individual pieces','اختيار قطع منفردة')
    if(!extras.dataset.ready||extras.dataset.sets!==String(sets))extras.open=!sets
    extras.dataset.sets=String(sets);extras.dataset.ready='yes'
    picked.replaceChildren()
    for(const [i,entry] of entries.entries()){
      const row=document.createElement('div');row.className='gift-row'
      if(entry.reference){
       const photo=new Image();photo.alt='';photo.src=entry.reference;photo.onerror=()=>photo.remove();row.append(photo)
      }
      const copy=document.createElement('div')
      const kind=document.createElement('small'),title=document.createElement('b'),line=document.createElement('span')
      kind.textContent=entry.group?say('Set','طقم')+' '+(i+1):say('Individual piece','قطعة منفردة')
      title.textContent=entry.name;line.textContent=entry.detail;copy.append(kind,title,line)
      const remove=document.createElement('button');remove.type='button'
      remove.textContent=say('Remove','إزالة');remove.setAttribute('aria-label',remove.textContent+' '+kind.textContent+' · '+entry.name)
      row.append(copy,remove);picked.append(row)
      remove.onclick=()=>{
       if(row.querySelector('.gift-choice'))return
       const ask=document.createElement('div');ask.className='gift-choice'
       const prompt=document.createElement('span');prompt.textContent=entry.group?say('Remove this set and its artwork?','إزالة الطقم والتصميم المرفق؟'):say('Remove this piece?','إزالة القطعة؟')
       const keep=document.createElement('button'),yes=document.createElement('button')
       keep.type=yes.type='button';keep.textContent=say('Keep','احتفاظ');yes.textContent=remove.textContent
       keep.onclick=()=>{ask.remove();remove.focus()}
       ask.onkeydown=e=>{if(e.key==='Escape')keep.click()}
       yes.onclick=()=>{
        entry.remove();selection();api.remember()
        const remaining=all('.gift-row > button');(remaining[Math.min(i,remaining.length-1)]||extras.querySelector('summary')).focus()
       }
       ask.append(prompt,keep,yes);row.append(ask);keep.focus()
      }
    }
    state.for='';
    recipientNote.hidden=!['both','corporate'].includes(api.recipient())
    for(const b of choices){
      const active=api.recipient();
      b.disabled=Boolean(Array.from(api.track.options).find(o=>o.value===b.dataset.choice)?.disabled);
      b.setAttribute('aria-pressed',String(b.dataset.choice===active));
      if(b.getAttribute('aria-pressed')==='true')state.for=b.querySelector('[data-t]').textContent;
    }
  }
  choices.forEach(b=>b.onclick=()=>{
    api.track.value=b.dataset.choice;
    emit(api.track,'change');selection();
    if(api.recipient())error.remove();
    else promptRecipient();
  });
  q('[data-t=lpiece]').htmlFor='piece';
  const placeholder=new Option(lang==='ar'?'اختر قطعة':'Choose a piece','',true,true);
  placeholder.disabled=true;
  const picker=q('#piece'),add=q('#addPiece');
  picker.replaceChildren(placeholder,...Array.from(api.pick.options,o=>new Option(o.text,o.value)));
  picker.value='';add.disabled=true;
  picker.onchange=()=>{add.disabled=!picker.value};
  q('#addPiece').onclick=()=>{
    if(!picker.value)return;
    api.pick.value=picker.value;
    document.getElementById('add-piece').click();
    selection();api.remember();picker.value='';add.disabled=true
    q('#picked .gift-row:last-child b')?.scrollIntoView({block:'nearest'})
  };
  function files(){
    state.files=Array.from(api.photoActions.querySelectorAll('.af-file-name'),n=>n.textContent);
    if(api.hasLogo())state.files.unshift(lang==='ar'?'الشعار':'Logo');
    q('#fileName').textContent=api.refInput.disabled||api.refInput.hasAttribute('aria-invalid')?
      api.refStatus.textContent:state.files.join(' · ')||empty;
    removals(q('#fileName'),api.photoActions.querySelectorAll('button'),files);

  }
  const file=q('#file'), drop=q('.drop');
  // A single picker and a single file list across the linked entry and contact.
  const attached=drop.closest('.field'),homeSlot=attached.parentElement;
  const earlyHint=document.createElement('p')
  earlyHint.className='tiny'
  earlyHint.textContent=lang==='ar'?'أضف لحد ٥ صور عشان نفهم الفكرة. دي مراجع للطلب ومش هتتطبع تلقائيًا.':'Add up to five photos to show us the idea. They guide the design. You approve artwork separately.'
  attached.append(earlyHint)
  function placeReference(n){
    const early=n===1&&location.hash==='#inspiration'
    earlyHint.hidden=!early
    if(early)q('[data-screen="1"] .sub').after(attached)
    else if(attached.parentElement!==homeSlot)homeSlot.append(attached)
  }
  drop.setAttribute('aria-describedby','fileName')
  q('#fileName').setAttribute('aria-live','polite')
  file.accept=api.refInput.accept;
  drop.tabIndex=0;drop.setAttribute('role','button');
  drop.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();file.click()}};
  function upload(list){
    if(api.refInput.disabled)return;
    api.refInput.files=list;emit(api.refInput,'change');file.value='';files();
  }
  file.onchange=()=>upload(file.files);
  drop.ondragover=e=>e.preventDefault();
  drop.ondrop=e=>{e.preventDefault();upload(e.dataTransfer.files)};
  for(const el of [api.refStatus,api.refInput,api.photoActions])
    new MutationObserver(files).observe(el,{attributes:true,subtree:true,childList:true,characterData:true});
  const restore=()=>{
    inputs.forEach((el,i)=>{
      const v=api.field(fields[i]).value;
      el.value=i===6?v.replace(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/,(_,d,m,y)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')):v;

      if(i<3&&i>0&&api.field('mode').value!=='range')el.value='';
    });
    selection();files();selectMode(api.field('mode').value||'exact');
    main.classList.add('treated');show(1);
  };
  // Keep the full set editor and its controls mounted, including saved artwork.
  const back=document.createElement('button');
  back.type='button';back.className='primary ui';back.textContent=q('[data-t=s1]').textContent;
  document.querySelector('.brief-title .wrap').append(back);
  back.onclick=()=>{api.resume();restore()};
  function advanced(studio=false){
    main.classList.remove('treated');
    if(studio){
      const panel=document.getElementById('studio'), proofs=document.getElementById('proofs');
      panel.open=true;
      if(location.hash==='#studio')proofs.open=false;
      requestAnimationFrame(()=>{if(!main.classList.contains('treated'))(location.hash==='#proofs'?proofs:panel).scrollIntoView({block:'start',behavior:'instant'})});
    }else window.scrollTo(0,0);
  }
  function openLinkedStudio(){
    if(!api.checkPanel.hidden||api.submitted())return;
    if(location.hash==='#inspiration'){
      main.classList.add('treated');show(1)
      requestAnimationFrame(()=>{
        if(location.hash!=='#inspiration')return
        drop.focus({preventScroll:true})
        drop.scrollIntoView({block:'center',behavior:'instant'})
      })
      return
    }
    if(location.hash==='#studio'||location.hash==='#proofs'){
      advanced(true);
      if(location.hash==='#proofs')document.getElementById('proofs').open=true;
    }
  }
  q('.studio').onclick=e=>{
    e.preventDefault();
    if(location.hash!=='#studio')location.hash='studio';
    else openLinkedStudio();
  };
  addEventListener('hashchange',openLinkedStudio);
  // A same-document link can target the existing hash without firing hashchange.
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    const dest=new URL(a.href,location.href);
    if(dest.origin===location.origin&&dest.pathname===location.pathname&&dest.search===location.search&&dest.hash==='#studio'&&location.hash==='#studio')openLinkedStudio();
  });
  api.onStudioHandoff(()=>{
    api.resume();
    restore();
    const heading=q('[data-screen="1"] .q');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start',behavior:'instant'});
    api.remember();
  });
  const error=document.createElement('p');error.className='err';error.id='stepError';error.setAttribute('role','alert');
  const fixes=document.createElement('div');fixes.className='review-fixes';
  function editAction(label,step,field){
    const button=document.createElement('button');button.type='button';button.className='edit';button.textContent=label;
    button.onclick=()=>{navigate(step);if(field){const input=field==='notes'?inputs[fields.indexOf('notes')]:q('#piece');input?.focus();input?.scrollIntoView({block:'center',behavior:'instant'})}};
    return button;
  }
  const send=q('#send'), consent=q('#consent2');
  const consentError=q('#sendErr'), consentBlock=q('#consentBlock');
  function clearConsentError(){
    consentError.hidden=true;consentError.textContent='';
    consent.removeAttribute('aria-invalid');consentBlock.removeAttribute('data-invalid');
  }
  consent.onchange=()=>{if(consent.checked)clearConsentError()};
  function requireConsent(){
    consent.setAttribute('aria-invalid','true');consentBlock.setAttribute('data-invalid','');
    consentError.hidden=false;
    consentError.textContent=lang==='ar'?AR.consentErr:'Please tick the required consent box before sending your quote request.';
    consentBlock.scrollIntoView({block:'center',behavior:'instant'});
    consent.focus({preventScroll:true});
    // Recheck after error text reflows in the shadow root. Do not steal a later focus.
    requestAnimationFrame(()=>{
      if(consent.checked||current!==4||consentError.hidden)return
      if(root.activeElement===send||root.activeElement?.matches(".q")||!root.activeElement)consent.focus({preventScroll:true})
      if(root.activeElement===consent){
        const bounds=consent.getBoundingClientRect()
        if(bounds.top<88||bounds.bottom>innerHeight-20)consent.scrollIntoView({block:'center',behavior:'instant'})
      }
    });
  }
  function promptRecipient(){
    const restricted=Array.from(api.track.options).some(o=>o.disabled);
    error.textContent=restricted?
      (lang==='ar'?'اختر مستلمًا يناسب القطع المختارة.':'Choose a recipient that matches your selected pieces.'):
      (lang==='ar'?'اختر لمن الهدية للمتابعة.':'Choose who the gift is for to continue.');
    choices.at(-1).after(error);
    error.scrollIntoView({block:'nearest'});
  }
  function navigate(n){
    if(send.disabled||api.submitted())return;
    error.remove();fixes.remove();
    if(n>1&&!(n===4&&current===3)&&!api.recipient()){show(1);promptRecipient();return}
    if(current===4&&n!==4){api.resume();consent.checked=false;clearConsentError()}
    if(n>=3&&current<3){
      inputs.slice(0,3).forEach(el=>el.setCustomValidity(''));
      set('quantity',inputs[0].value);quantities();
      const mode=effectiveQuantityMode(),range=mode==='range',exact=mode==='exact';
      const valid=v=>Number.isInteger(Number(v))&&Number(v)>=1&&Number(v)<=1000000;
      if(api.hasLoose()||!api.setQuantities().length){
        for(const i of range?[1,2]:exact?[0]:[]){
          const v=inputs[i].value;
          if(inputs[i].validity.badInput||!valid(v)||i===2&&Number(v)<=Number(inputs[1].value)){
            show(2);inputs[i].setCustomValidity(lang==='ar'?'أدخل عددًا صحيحًا صالحًا، ويجب أن يكون الحد الأعلى أكبر من الأدنى.':'Enter a whole number from 1 to 1,000,000; the upper range must exceed the lower.');inputs[i].reportValidity();return;
          }
        }
      }
      const invalid=api.setQuantities().findIndex((p,i)=>q('#qty-set-'+i)?.validity.badInput||p.qty&&!valid(p.qty));
      if(invalid!==-1){show(2);const el=q('#qty-set-'+invalid);el.setCustomValidity(lang==='ar'?'أدخل عددًا صحيحًا من 1 إلى 1,000,000 أو اترك الحقل فارغًا.':'Enter a whole number from 1 to 1,000,000 or leave blank.');el.reportValidity();return}
    }
    if(n===4&&current!==4){
      const draft=api.preview();
      selection();files();
      state.for=q('[data-choice="'+api.track.value+'"] [data-t]')?.textContent||state.for;
      state.name=draft.name;state.contact=draft.contact;state.draft=draft;
      state.packs=draft.mode==='range'?draft.low+'–'+draft.high:draft.quantity||draft.packs?.map(p=>p.qty||'—').join(' · ')||'—';
    }
    show(n);
    const heading=q('.screen.on .q');heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  all('[data-go]').forEach(b=>b.onclick=()=>navigate(+b.dataset.go));
  all('.steps button').forEach((b,i)=>{b.setAttribute('aria-label',lang==='ar'?('الخطوة '+(i+1)+' من 4: '+b.querySelector('span').textContent):('Step '+(i+1)+' of 4: '+b.querySelector('span').textContent));b.onclick=()=>navigate(i+1)});
  send.onclick=async()=>{
    if(!consent.checked){requireConsent();return}
    clearConsentError();
    fixes.remove();send.before(error);error.textContent='';
    let result;
    try{result=api.prepareSend()}catch(e){console.error('Quote validation failed',e)}
    if(!result?.draft){
      error.textContent=result?.message|| (lang==='ar'?'راجع تفاصيل الطلب ثم حاول مرة أخرى.':'Check your request details and try again.');
      if(result?.key==='notes'){
        fixes.replaceChildren(editAction(lang==='ar'?'تعديل الهدايا':'Edit gifts',1,'piece'),editAction(lang==='ar'?'إضافة ملاحظات':'Add notes',3,'notes'));error.after(fixes);
      }
      error.tabIndex=-1;error.focus({preventScroll:true});error.scrollIntoView({block:'center',behavior:'instant'});
      return;
    }
    send.disabled=true;consent.disabled=true;api.consent.checked=true;
    await document.querySelector('.save-order').onclick();
    const receipt=document.querySelector('.quote-receipt');
    if(api.submitted()&&receipt){
      advanced();
      receipt.querySelector('h1').focus({preventScroll:true});
      receipt.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if(api.submitted()||!api.checkPanel.hidden){advanced();document.querySelector('.quote-receipt,#follow:not([hidden]),.pending-send:not([hidden])')?.scrollIntoView({block:'center'});return}
    send.disabled=false;consent.disabled=false;error.textContent=api.feedback.textContent;
  };
  restore();
  if(!api.checkPanel.hidden)advanced();
  else openLinkedStudio();
};
