import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/me', data);
export const getUserProfile = (id) => API.get(`/auth/user/${id}`);

// Posts
export const getPosts = (params) => API.get('/posts', { params });
export const getPost = (id) => API.get(`/posts/${id}`);
export const createPost = (data) => API.post('/posts', data);
export const updatePost = (id, data) => API.put(`/posts/${id}`, data);
export const deletePost = (id) => API.delete(`/posts/${id}`);
export const likePost = (id) => API.post(`/posts/${id}/like`);
export const getAuthorPosts = (userId) => API.get(`/posts/author/${userId}`);

// Comments
export const getComments = (postId) => API.get(`/comments/post/${postId}`);
export const createComment = (postId, data) => API.post(`/comments/post/${postId}`, data);
export const deleteComment = (id) => API.delete(`/comments/${id}`);
export const editComment = (id, data) => API.put(`/comments/${id}`, data);

export default API;
