import OG from "../../components/OpenGraph/OG";
import { PNG } from "../../components/OpenGraph/createImage";
import type { APIRoute, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import { splitEpisodeTitle } from "../../lib/episodes";
// import fs from "fs/promises";

export async function getStaticPaths() {
  const blog = await getCollection(
    "posts",
    ({ data }) => !import.meta.env.PROD || data.status === "published",
  );
  // const blogData = await getBlogFrontmatterCollection();
  return blog.map((post) => {
    const { code, name } = splitEpisodeTitle(post);

    return {
      params: {
        slug: post.id.replace(/^\/?posts\//, ''),
      },
      props: {
        title: name,
        label: code,
      },
    };
  });
}

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute = async function get({ props }) {
  const png = await PNG(OG(props as Props));
  return new Response(png as unknown as ReadableStream, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400, s-maxage=604800",
    },
  });
};

// const getBlogFrontmatterCollection = async () => {
//   const contentDir = "src/content/posts";
//   const files = await fs.readdir(contentDir);
//   const mdx = files.filter((file) => file.endsWith(".mdx"));
//   const frontmatter = mdx.map(async (file) => {
//     const content = await fs.readFile(`${contentDir}/${file}`, "utf-8");
//     const { data } = matter(content);
//     return data;
//   });
//   return Promise.all(frontmatter);
// };
