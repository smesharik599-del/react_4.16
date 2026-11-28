import { useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import ArticleCard from "../components/ArticleCard";
import { getApi } from "../Api/getApi";

const LIMIT = 10;

function ArticlesPage() {
  const { token } = useOutletContext();

  const [articles, setArticles] = useState([]);
  const [articlesCount, setArticlesCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const totalPages = Math.ceil(articlesCount / LIMIT);

  useEffect(() => {
    const controller = new AbortController();

    async function loadArticles() {
      setLoading(true);
      setError("");

      const offset = (page - 1) * LIMIT;

      try {
        const data = await getApi(LIMIT, offset, controller.signal, token);

        setArticles(data.articles);
        setArticlesCount(data.articlesCount);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadArticles();

    return () => {
      controller.abort();
    };
  }, [page, retry, token]);

  function handleRetry() {
    setRetry((current) => current + 1);
  }

  function handleArticleUpdate(updatedArticle) {
    setArticles((currentArticles) =>
      currentArticles.map((article) =>
        article.slug === updatedArticle.slug ? updatedArticle : article,
      ),
    );
  }

  return (
    <section className="articles-page">
      <div className="articles-page__banner">
        <h1>RealWorld Blog</h1>
        <p>A place to share your knowledge.</p>
      </div>

      <div className="articles-page__container">
        <h2 className="articles-page__heading">Global Feed</h2>

        {loading && <p className="status-message">Loading articles...</p>}

        {!loading && error && (
          <div className="error-message">
            <p>{error}</p>

            <button
              className="retry-button"
              type="button"
              onClick={handleRetry}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <p className="status-message">No articles found.</p>
        )}

        {!loading && !error && articles.length > 0 && (
          <>
            <div className="articles-list">
              {articles.map((article) => (
                <ArticleCard
                  key={article.slug}
                  article={article}
                  token={token}
                  onArticleUpdate={handleArticleUpdate}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <nav className="pagination" aria-label="Articles pagination">
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((pageNumber) => (
                  <button
                    className={`pagination__button ${
                      page === pageNumber ? "pagination__button--active" : ""
                    }`}
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    disabled={page === pageNumber}
                  >
                    {pageNumber}
                  </button>
                ))}
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default ArticlesPage;
