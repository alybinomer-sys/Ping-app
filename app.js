(() => {
  const $ = id => document.getElementById(id);

  const auth = $("auth");
  const welcome = $("welcome");
  const privacy = $("privacy");
  const status = $("status");

  const redirectURL = "https://alybinomer-sys.github.io/Ping-app/";

  const configured =
    window.supabase &&
    window.PING_SUPABASE_URL &&
    window.PING_SUPABASE_ANON_KEY;

  const client = configured
    ? window.supabase.createClient(
        window.PING_SUPABASE_URL,
        window.PING_SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false,
            flowType: "pkce"
          }
        }
      )
    : null;

  function show(section) {
    [auth, welcome, privacy].forEach(
      item => item.classList.add("hidden")
    );
    section.classList.remove("hidden");
  }

  function message(text, success = false) {
    status.textContent = text;
    status.style.color = success ? "#83e6b0" : "#ff7185";
  }

  function valid() {
    const email = $("email").value.trim();
    const password = $("password").value;

    if (!email || password.length < 6) {
      message("Enter your email and a password of at least 6 characters.");
      return null;
    }

    return { email, password };
  }

  async function openAccount(session) {
    if (!session) return;

    $("accountEmail").textContent = session.user.email || "";
    show(welcome);
  }

  async function initialise() {
    if (!client) {
      message("Connection setup is not available.");
      return;
    }

    const code = new URLSearchParams(
      window.location.search
    ).get("code");

    if (code) {
      message("Confirming your account…");

      const { data, error } =
        await client.auth.exchangeCodeForSession(code);

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

      if (error) {
        message("Confirmation failed. Please try signing in again.");
        return;
      }

      if (data.session) {
        await openAccount(data.session);
        return;
      }
    }

    const { data, error } = await client.auth.getSession();

    if (error) {
      message(error.message);
      return;
    }

    if (data.session) {
      await openAccount(data.session);
    }
  }

  $("signup").onclick = async () => {
    if (!client) {
      message("Supabase connection is unavailable.");
      return;
    }

    const details = valid();
    if (!details) return;

    message("Creating your account…");

    const { data, error } = await client.auth.signUp({
      email: details.email,
      password: details.password,
      options: {
        emailRedirectTo: redirectURL,
        data: {
          marketing_opt_in: $("marketing").checked
        }
      }
    });

    if (error) {
      message(error.message);
      return;
    }

    if (data.session) {
      await openAccount(data.session);
    } else {
      message(
        "Account created! Check your email and confirm your account.",
        true
      );
    }
  };

  $("login").onclick = async () => {
    if (!client) {
      message("Supabase connection is unavailable.");
      return;
    }

    const details = valid();
    if (!details) return;

    message("Signing in…");

    const { data, error } =
      await client.auth.signInWithPassword(details);

    if (error) {
      message(error.message);
      return;
    }

    await openAccount(data.session);
  };

  $("logout").onclick = async () => {
    if (client) {
      await client.auth.signOut();
    }

    show(auth);
  };

  $("privacyLink").onclick =
    $("privacyLink2").onclick = () => show(privacy);

  $("back").onclick = () => show(auth);

  if (client) {
    client.auth.onAuthStateChange((event, session) => {
      if (
        session &&
        ["SIGNED_IN", "TOKEN_REFRESHED", "INITIAL_SESSION"].includes(event)
      ) {
        openAccount(session);
      }
    });

    initialise();
  }
})();
