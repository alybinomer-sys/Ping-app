(() => {
 const $=id=>document.getElementById(id);
 const auth=$("auth"),welcome=$("welcome"),privacy=$("privacy"),status=$("status");
 const configured=window.supabase && window.PING_SUPABASE_URL && window.PING_SUPABASE_ANON_KEY && !window.PING_SUPABASE_URL.includes("YOUR_");
 const client=configured?window.supabase.createClient(window.PING_SUPABASE_URL,window.PING_SUPABASE_ANON_KEY):null;
 function show(which){[auth,welcome,privacy].forEach(x=>x.classList.add("hidden"));which.classList.remove("hidden");}
 function message(t,ok=false){status.textContent=t;status.style.color=ok?"#83e6b0":"#ff7185";}
 function valid(){const email=$("email").value.trim(),password=$("password").value;if(!email||password.length<6){message("Enter a valid email and a password of at least 6 characters.");return null;}return {email,password};}
 async function refresh(){if(!client)return;const {data:{session}}=await client.auth.getSession();if(session){$("accountEmail").textContent=session.user.email||"";show(welcome)}}
 $("signup").onclick=async()=>{if(!client){message("Supabase setup is not available. Check your connection and config.");return;}const v=valid();if(!v)return;message("Creating your account…");const {data,error}=await client.auth.signUp({email:v.email,password:v.password,options:{data:{marketing_opt_in:$("marketing").checked}}});if(error){message(error.message);return;}if(data.session){$("accountEmail").textContent=v.email;show(welcome)}else message("Check your email for a confirmation link, then sign in.",true);};
 $("login").onclick=async()=>{if(!client){message("Supabase setup is not available.");return;}const v=valid();if(!v)return;message("Signing in…");const {data,error}=await client.auth.signInWithPassword(v);if(error){message(error.message);return;}$("accountEmail").textContent=data.user.email||v.email;show(welcome);};
 $("logout").onclick=async()=>{await client?.auth.signOut();show(auth)};
 $("privacyLink").onclick=$("privacyLink2").onclick=()=>show(privacy);$("back").onclick=()=>show(auth);
 if(client)refresh();else message("Connection setup needed.");
})();