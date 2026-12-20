import api from './axios';

// Public - Get answered product questions
export const getProductQuestions = async (productId) => {
  const response = await api.get(
    `/questions/products/${productId}`
  );

  return response.data;
};

// Customer - Ask a question
export const askQuestion = async (productId, question) => {
  const response = await api.post(
    `/questions/products/${productId}`,
    { question }
  );

  return response.data;
};

// Admin - Get all questions
export const getAllQuestions = async () => {
  const response = await api.get('/questions/admin');

  return response.data;
};

// Admin - Answer a question
export const answerQuestion = async (id, answer) => {
  const response = await api.put(
    `/questions/admin/${id}/answer`,
    { answer }
  );

  return response.data;
};
// Admin - Delete question
export const deleteQuestion = async (id) => {
  await api.delete(`/questions/admin/${id}`);
};

// Admin - Delete answer only
export const deleteQuestionAnswer = async (id) => {
  const response = await api.delete(
    `/questions/admin/${id}/answer`
  );

  return response.data;
};