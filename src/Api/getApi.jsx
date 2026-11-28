const API = "https://realworld.habsida.net/api";

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error(
        "Слишком много запросов. Подожди около минуты и попробуй снова.",
      );
    }

    throw new Error(
      data?.message ||
        `Ошибка сервера: ${response.status} ${response.statusText}`,
    );
  }

  return data;
}

function getAuthHeaders(token) {
  if (!token) {
    return {};
  }

  return {
    Authorization: `Token ${token}`,
  };
}

export async function getApi(limit, offset, signal, token) {
  const response = await fetch(
    `${API}/articles?limit=${limit}&offset=${offset}`,
    {
      signal,
      headers: getAuthHeaders(token),
    },
  );

  return handleResponse(response);
}

export async function getArticle(slug, signal, token) {
  const response = await fetch(`${API}/articles/${encodeURIComponent(slug)}`, {
    signal,
    headers: getAuthHeaders(token),
  });

  return handleResponse(response);
}

export async function toggleFavorite(slug, favorited, token) {
  if (!token) {
    throw new Error("Чтобы поставить лайк, нужно войти в аккаунт.");
  }

  const method = favorited ? "DELETE" : "POST";

  const response = await fetch(
    `${API}/articles/${encodeURIComponent(slug)}/favorite`,
    {
      method,
      headers: {
        Authorization: `Token ${token}`,
      },
    },
  );

  const data = await handleResponse(response);

  return data.article;
}
