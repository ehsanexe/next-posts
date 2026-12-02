"use server";

import { redirect } from "next/navigation";

import { storePost, updatePostLikeStatus } from "@/lib/posts";
import { uploadImage } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";

export async function createPost(prevState, formData) {
  const title = formData.get("title");
  const image = formData.get("image");
  const content = formData.get("content");

  const errors = [];

  if (!title) {
    errors.push("Title is required");
  }

  if (!content) {
    errors.push("Content is required");
  }

  if (!image || image.size === 0) {
    errors.push("Image is required");
  }

  if (errors.length > 0) {
    return { errors };
  }


  let imageUrl;

  try {
    imageUrl = await uploadImage(image);

  } catch (error) {
    throw new Error("Image upload failed, post not created. Please try again later.");
  }

  await storePost({
    imageUrl,
    title,
    content,
    userId: 1,
  });

  revalidatePath("/feed");
  redirect("/feed");
}

export async function toggleLike(postId) {
  await updatePostLikeStatus(postId, 2);
  revalidatePath("/feed");
}
