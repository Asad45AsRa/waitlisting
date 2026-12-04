"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  emailExists,
  getMe,
  isValidEmail,
  isValidName,
  logIn,
  safeNext,
  signUp,
  takePendingEmail,
} from "../../lib/authClient";
import {
  AVATARS,
  IMG_BACKGROUND,
  IMG_FLAME_LOGO,
  IMG_PERPRUN_LOGO,
} from "./authConstants";

import styles from "./AuthFlow.module.css";

type Mode = "login" | "signup";
type Step = "email" | "name" | "avatar";

/**
 * One screen for /auth/login and /auth/signup. No emails are sent anywhere.
 *  - Email already registered  -> logged in straight away (login)
 *  - Email is new (first time) -> name -> avatar -> account created + logged in (signup)
 */
export function AuthFlow({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState(0); // avatar INDEX (0-20), the server stores the index
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Where to go after login/signup: ?next=/play (from the Play button) or the leaderboard.
  const goNext = () => router.replace(safeNext(new URLSearchParams(window.location.search).get("next")));

  useEffect(() => {
    // Email already entered on the landing page and it is new -> continue with name.
    const pending = takePendingEmail();
    if (pending && isValidEmail(pending)) {
      setEmail(pending);
      setStep("name");
    }
    // Already signed in (valid 24h session) -> no need to see this screen.
    getMe().then((me) => me && goNext());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong. Try again.");

  async function onEmailSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    if (!email.trim()) return setError("Email is required");
    if (!isValidEmail(email)) return setError("Enter a valid email");
    setBusy(true);
    try {
      if (await emailExists(email)) {
        await logIn(email); // existing user -> login
        goNext();
      } else {
        setStep("name"); // first time -> signup
      }
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  function onNameSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isValidName(username)) return setError("Name: 3-16 letters, numbers or _");
    setStep("avatar");
  }

  async function onAvatarSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await signUp(email, username, avatar);
      goNext();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const title =
    step === "avatar" ? "Pick Your Avatar" : step === "name" ? "Choose Your Name" : "Welcome to PerpRun";
  const subtitle =
    step === "avatar"
      ? "Choose how you'll show up on the leaderboard"
      : step === "name"
        ? "New here! Enter a name for the leaderboard"
        : mode === "login"
          ? "Enter your email to log in"
          : "Enter your email to get started";

  return (
    <main className={styles.page} style={{ backgroundImage: `url(${IMG_BACKGROUND})` }}>
      <div className={styles.wrap}>
        <Image src={IMG_PERPRUN_LOGO} alt="PerpRun" width={380} height={170} priority unoptimized className={styles.brand} />

        <section className={styles.card}>
          <Image src={IMG_FLAME_LOGO} alt="" width={84} height={84} priority unoptimized className={styles.flame} />
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.subtitle}>{subtitle}</p>

          {step === "email" && (
            <form noValidate onSubmit={onEmailSubmit} className={styles.form}>
              <label htmlFor="email" className={styles.label}>
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
                className={`${styles.input} ${error ? styles.inputError : ""}`}
              />
              <button type="submit" disabled={busy} className={styles.button}>
                Continue
              </button>
            </form>
          )}

          {step === "name" && (
            <form noValidate onSubmit={onNameSubmit} className={styles.form}>
              <label htmlFor="username" className={styles.label}>
                Name
              </label>
              <input
                id="username"
                type="text"
                autoComplete="nickname"
                maxLength={16}
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={!!error}
                className={`${styles.input} ${error ? styles.inputError : ""}`}
              />
              <button type="submit" className={styles.button}>
                Continue
              </button>
            </form>
          )}

          {step === "avatar" && (
            <form noValidate onSubmit={onAvatarSubmit} className={styles.form}>
              <div role="radiogroup" aria-label="Avatar" className={styles.avatarGrid}>
                {AVATARS.map((src, i) => {
                  const selected = avatar === i;
                  return (
                    <button
                      key={src}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`Avatar ${i + 1}`}
                      onClick={() => setAvatar(i)}
                      className={styles.avatarBtn}
                    >
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="120px"
                        className={`${styles.avatarImg} ${!selected ? styles.avatarDim : ""}`}
                      />
                      <span className={`${styles.avatarRing} ${selected ? styles.avatarRingOn : ""}`} />
                    </button>
                  );
                })}
              </div>
              <button type="submit" disabled={busy} className={styles.button} style={{ marginTop: 24 }}>
                Play
              </button>
            </form>
          )}

          {error && (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          )}
        </section>

        <p className={styles.footer}>
          {step !== "email" ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep(step === "avatar" ? "name" : "email");
              }}
            >
              Back
            </button>
          ) : mode === "login" ? (
            <>
              Don&apos;t have an account? <Link href="/auth/signup">Sign up</Link>
            </>
          ) : (
            <>
              Already have an account? <Link href="/auth/login">Log in</Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}