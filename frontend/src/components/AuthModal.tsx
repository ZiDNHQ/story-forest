import { useState } from "react";
import { useAuth } from "../services/auth";
import SimpleIcon from "./SimpleIcon";

export default function AuthModal({ mode, onClose }: { mode: "login" | "register"; onClose: () => void }) {
  const { login, register } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "register") {
        if (form.password !== form.confirm) throw new Error("两次密码不一致");
        await register(form.username, form.email, form.password);
      } else {
        await login(form.email || form.username, form.password);
      }
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "请求失败";
      // axios 错误携带 response.data.error
      const anyErr = err as { response?: { data?: { error?: string } } };
      setError(anyErr.response?.data?.error || msg);
    } finally {
      setBusy(false);
    }
  }

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [field]: e.target.value });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-backdrop absolute inset-0" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={mode === "login" ? "登录" : "注册"} className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative z-10 fade-in">
        <button onClick={onClose} className="absolute right-4 top-4 text-neutral-500 hover:text-neutral-800" aria-label="关闭"><SimpleIcon name="close" className="h-5 w-5" /></button>
        <h2 className="text-2xl font-bold text-center mb-6">
          {mode === "login" ? "登录" : "注册"}
        </h2>
        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label htmlFor="register-username" className="block text-sm font-medium text-neutral-700 mb-1">用户名</label>
              <input
                type="text"
                id="register-username"
                required
                value={form.username}
                onChange={update("username")}
                className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/50"
                placeholder="请输入用户名"
              />
            </div>
          )}
          <div>
            <label htmlFor="auth-account" className="block text-sm font-medium text-neutral-700 mb-1">
              {mode === "login" ? "邮箱 / 用户名" : "邮箱"}
            </label>
            <input
              type={mode === "login" ? "text" : "email"}
              id="auth-account"
              required
              value={mode === "login" ? form.email || form.username : form.email}
              onChange={update("email")}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/50"
              placeholder={mode === "login" ? "邮箱或用户名" : "请输入邮箱"}
            />
          </div>
          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-neutral-700 mb-1">密码</label>
            <input
              type="password"
              id="auth-password"
              required
              value={form.password}
              onChange={update("password")}
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/50"
              placeholder="请输入密码"
            />
          </div>
          {mode === "register" && (
            <div>
              <label htmlFor="auth-confirm" className="block text-sm font-medium text-neutral-700 mb-1">确认密码</label>
              <input
                type="password"
                id="auth-confirm"
                required
                value={form.confirm}
                onChange={update("confirm")}
                className="w-full px-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary/50"
                placeholder="请再次输入密码"
              />
            </div>
          )}
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-secondary text-white py-2 rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50"
          >
            {busy ? "处理中..." : mode === "login" ? "登录" : "注册"}
          </button>
        </form>
      </div>
    </div>
  );
}
