import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useOutletContext } from "react-router";
import { showServerErrors } from "../Api/apiErrors";

function SignUpPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch("password");
  const consent = watch("consent", false);

  const { saveAuthUser } = useOutletContext();

  async function onSubmit(data) {
    if (!data.consent) return;

    try {
      const response = await fetch("https://realworld.habsida.net/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user: {
            username: data.username,
            email: data.email,
            password: data.password,
          },
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        showServerErrors(result.errors, setError);
        return;
      }

      saveAuthUser(result.user);
      navigate("/");
    } catch {
      setError("root.server", {
        type: "server",
        message: "Не удалось подключиться к серверу.",
      });
    }
  }

  return (
    <div>
      <h1>Sign Up</h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <input
          {...register("username", {
            required: "Введите имя",
            minLength: {
              value: 3,
              message: "Имя должно содержать не менее 3 символов",
            },
            maxLength: {
              value: 20,
              message: "Имя должно содержать не более 20 символов",
            },
          })}
          placeholder="Username"
        />
        {errors.username && <p>{errors.username.message}</p>}

        <input
          {...register("email", {
            required: "Введите email",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Введите корректный email",
            },
          })}
          placeholder="Email"
        />
        {errors.email && <p>{errors.email.message}</p>}

        <input
          {...register("password", {
            required: "Введите пароль",
            minLength: {
              value: 6,
              message: "Пароль должен содержать не менее 6 символов",
            },
            maxLength: {
              value: 40,
              message: "Пароль должен содержать не более 40 символов",
            },
          })}
          type="password"
          placeholder="Password"
        />
        {errors.password && <p>{errors.password.message}</p>}

        <input
          {...register("confirmPassword", {
            required: "Подтвердите пароль",
            validate: (value) => value === password || "Пароли не совпадают",
          })}
          type="password"
          placeholder="Confirm Password"
        />
        {errors.confirmPassword && <p>{errors.confirmPassword.message}</p>}

        <label>
          <input
            type="checkbox"
            {...register("consent", {
              required: "Необходимо согласие на обработку персональных данных",
            })}
          />
          Я согласен на обработку персональных данных
        </label>

        {errors.consent && <p>{errors.consent.message}</p>}

        {errors.root?.server && <p>{errors.root.server.message}</p>}

        <button type="submit" disabled={isSubmitting || !consent}>
          Sign Up
        </button>
      </form>
    </div>
  );
}

export default SignUpPage;
