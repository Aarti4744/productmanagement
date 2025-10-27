export const getProducts = async () => {
  const res = await fetch('https://dummyjson.com/products');
  return await res.json();
};

export const getProductById = async (id) => {
  const res = await fetch(`https://dummyjson.com/products/${id}`);
  return await res.json();
};
