import { auth } from "../Auth.js";

const login = {
  render() {
    return `
      <div class="bg-surface-container-lowest text-on-surface min-h-screen flex flex-col">

        <main class="flex-grow flex items-center justify-center px-gutter py-xxl">
          <div class="w-full max-w-[440px] space-y-xl">

            <!-- Brand -->
            <div class="text-center space-y-md">
              <h1 class="font-headline-md text-headline-md font-bold text-primary tracking-tight">Riwiflow</h1>
              <p class="font-body-md text-body-md text-on-surface-variant">Sign in to your professional workspace</p>
            </div>

            <!-- Card -->
            <div class="bg-surface-container-lowest border border-outline-variant p-xl rounded-xl space-y-lg">
              <form class="space-y-lg" id="loginForm">

                <!-- Error banner -->
                <div id="loginError" class="hidden bg-error-container text-on-error-container px-md py-sm rounded-lg font-body-sm text-body-sm flex items-center gap-sm">
                  <span class="material-symbols-outlined text-[18px]">error</span>
                  <span id="loginErrorMsg">Invalid email or password.</span>
                </div>

                <!-- Email -->
                <div class="space-y-sm">
                  <label class="font-label-md text-label-md text-on-surface" for="email">Email address</label>
                  <input
                    class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all placeholder:text-outline"
                    id="email" name="email" type="email" placeholder="name@company.com" required
                  />
                </div>

                <!-- Password -->
                <div class="space-y-sm">
                  <div class="flex justify-between items-center">
                    <label class="font-label-md text-label-md text-on-surface" for="password">Password</label>
                    <a class="font-label-md text-label-md text-primary hover:underline" href="#">Forgot password?</a>
                  </div>
                  <input
                    class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all placeholder:text-outline"
                    id="password" name="password" type="password" placeholder="••••••••" required
                  />
                </div>

                <!-- Submit -->
                <div class="pt-sm">
                  <button
                    class="w-full bg-primary hover:opacity-90 text-on-primary font-label-md text-label-md py-md px-lg rounded-lg transition-all active:scale-[0.98] duration-150 flex items-center justify-center gap-sm"
                    type="submit" id="loginBtn"
                  >
                    Sign In
                    <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </form>

              <!-- Divider -->
              <div class="relative py-sm">
                <div class="absolute inset-0 flex items-center">
                  <div class="w-full border-t border-outline-variant"></div>
                </div>
                <div class="relative flex justify-center">
                  <span class="bg-surface-container-lowest px-md text-outline font-label-sm text-label-sm uppercase tracking-widest">
                    or continue with
                  </span>
                </div>
              </div>

              <!-- Google (decorative) -->
              <button class="w-full flex items-center justify-center gap-md py-md border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-container-low transition-colors duration-200" type="button">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" class="w-4 h-4" />
                Sign in with Google
              </button>
            </div>

            <!-- Footer -->
            <div class="text-center">
              <p class="font-body-sm text-body-sm text-on-surface-variant">
                Don't have an account?
                <a class="text-primary font-label-md hover:underline" href="#">Create an account</a>
              </p>
            </div>

          </div>
        </main>

        <!-- Atmospheric background -->
        <div class="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary-fixed/20 blur-[120px] rounded-full"></div>
          <div class="absolute bottom-[-10%] left-[-10%] w-[30%] h-[30%] bg-primary-fixed/10 blur-[100px] rounded-full"></div>
        </div>

      </div>
    `;
  },

  mounted() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const btn      = document.getElementById("loginBtn");
      const errorBox = document.getElementById("loginError");
      const email    = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;

      errorBox.classList.add("hidden");
      btn.innerHTML = `<span class="material-symbols-outlined text-[18px]">progress_activity</span> Signing in…`;
      btn.disabled = true;

      try {
        await auth.login(email, password);
        history.pushState(null, "", "/board");
        import("../router.js").then(({ router }) => router());
      } catch (err) {
        errorBox.classList.remove("hidden");
        document.getElementById("loginErrorMsg").textContent = "Invalid email or password.";
        btn.innerHTML = `Sign In <span class="material-symbols-outlined text-[18px]">arrow_forward</span>`;
        btn.disabled = false;
      }
    });
  }
};

export default login;