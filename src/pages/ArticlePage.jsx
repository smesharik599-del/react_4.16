import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { useOutletContext, useParams } from "react-router";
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
      setFavoriteError(error.message);
    } finally {
      setFavoriteLoading(false);
    }
  }

  if (result.slug !== slug || result.token !== token || result.loading) {
    return <p className="status-message">Загрузка статьи...</p>;
  }

  if (result.error) {
    return (
      <div className="error-message">
        <p>{result.error}</p>

        <button
          className="retry-button"
          type="button"
          onClick={() => setRetry((current) => current + 1)}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (!result.article) {
    return <p className="status-message">Статья не найдена.</p>;
  }

  const article = result.article;

  return (
    <article className="article-page">
      <div className="article-page__banner">
        <div className="article-page__banner-content">
          <h1>{article.title}</h1>

          <div className="article-page__actions">
            <span className="article-page__author">
              {article.author.username}
            </span>

            <button
              className={`article-like ${
                article.favorited ? "article-like--active" : ""
              }`}
              type="button"
              onClick={handleFavorite}
              disabled={favoriteLoading}
              aria-pressed={Boolean(article.favorited)}
            >
              <span aria-hidden="true">♥</span>
              {article.favorited ? "Убрать лайк" : "Поставить лайк"} (
              {article.favoritesCount})
            </button>
          </div>

          {favoriteError && (
            <p className="favorite-error" role="alert">
              {favoriteError}
            </p>
          )}
        </div>
      </div>

      <div className="article-page__content">
        <ReactMarkdown>{article.body}</ReactMarkdown>

        <div className="article-page__footer">
          <span>Автор: {article.author.username}</span>

          <button
            className={`article-like ${
              article.favorited ? "article-like--active" : ""
            }`}
            type="button"
            onClick={handleFavorite}
            disabled={favoriteLoading}
            aria-pressed={Boolean(article.favorited)}
          >
            <span aria-hidden="true">♥</span>
            {article.favoritesCount}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ArticlePage;
