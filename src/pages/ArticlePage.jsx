import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router";

import { getArticle, toggleFavorite } from "../Api/getApi";

function ArticlePage() {
  const { slug } = useParams();
  const { token } = useOutletContext();

  const [result, setResult] = useState({
    slug: null,
    token: null,
    article: null,
    loading: true,
    error: "",
  });

  const [retry, setRetry] = useState(0);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");
  const navigate = useNavigate();
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  useEffect(() => {
    const controller = new AbortController();

    async function loadArticle() {
      try {
        const data = await getArticle(slug, controller.signal, token);

        if (!controller.signal.aborted) {
          setResult({
            slug,
            token,
            article: data.article,
            loading: false,
            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            slug,
            token,
            article: null,
            loading: false,
            error: error.message || "Не удалось загрузить статью.",
          });
        }
      }
    }

    loadArticle();

    return () => {
      controller.abort();
    };
  }, [slug, token, retry]);
  async function handleDelete() {
    const confirmed = window.confirm(
      "Ты действительно хочешь удалить эту статью?",
    );

    if (!confirmed) return;
    if (!token || deleteLoading) return;

    setDeleteLoading(true);
    setDeleteError("");

    try {
      const response = await fetch(
        `https://realworld.habsida.net/api/articles/${article.slug}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Не удалось удалить статью.");
      }

      navigate("/");
    } catch (error) {
      setDeleteError(error.message || "Ошибка при удалении статьи.");
    } finally {
      setDeleteLoading(false);
    }
  }
  async function handleFavorite() {
    const article = result.article;

    if (!token) {
      setFavoriteError("Войди в аккаунт, чтобы ставить лайки.");
      return;
    }

    if (!article || favoriteLoading) {
      return;
    }

    setFavoriteLoading(true);
    setFavoriteError("");

    try {
      const updatedArticle = await toggleFavorite(
        article.slug,
        article.favorited,
        token,
      );

      setResult((current) => ({
        ...current,
        article: updatedArticle,
      }));
    } catch (error) {
      setFavoriteError(
        error.message || "Не удалось изменить лайк. Попробуй ещё раз.",
      );
    } finally {
      setFavoriteLoading(false);
    }
  }

  if (result.slug !== slug || result.token !== token || result.loading) {
    return <p>Загрузка статьи...</p>;
  }

  if (result.error) {
    return (
      <div>
        <p>{result.error}</p>

        <button
          type="button"
          onClick={() => setRetry((current) => current + 1)}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (!result.article) {
    return <p>Статья не найдена.</p>;
  }

  const article = result.article;

  return (
    <article>
      <h1>{article.title}</h1>

      <p>Автор: {article.author.username}</p>

      <button
        type="button"
        onClick={handleFavorite}
        disabled={favoriteLoading}
        aria-pressed={Boolean(article.favorited)}
      >
        {article.favorited ? "Убрать лайк" : "Поставить лайк"} (
        {article.favoritesCount})
      </button>

      {favoriteError && <p role="alert">{favoriteError}</p>}

      <ReactMarkdown>{article.body}</ReactMarkdown>

      <hr />

      <p>Автор: {article.author.username}</p>
      <div>
        {token ? (
          <button
            type="button"
            onClick={() => navigate(`/articles/${article.slug}/edit`)}
          >
            Edit article
          </button>
        ) : (
          <p>Пожалуйста, войдите в аккаунт, чтобы редактировать статью.</p>
        )}
      </div>
      {token && (
        <button type="button" onClick={handleDelete} disabled={deleteLoading}>
          {deleteLoading ? "Deleting..." : "Delete article"}
        </button>
      )}

      {deleteError && <p role="alert">{deleteError}</p>}
    </article>
  );
}

export default ArticlePage;
