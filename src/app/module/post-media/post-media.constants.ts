export const postSearchableFields = ["content", "author.name"];

export const postFilterableFields = [
  "authorId",
  "sharedPostId",
  "isEdited",
  "author.role",
];

export const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
      image: true,
      role: true,
      member: {
        select: {
          username: true,
          avatarUrl: true,
          isVerified: true,
        },
      },
    },
  },
  postMedias: {
    orderBy: {
      order: "asc" as const,
    },
  },
  sharedPost: {
    include: {
      author: {
        select: {
          id: true,
          name: true,
          image: true,
          role: true,
          member: {
            select: {
              username: true,
              avatarUrl: true,
              isVerified: true,
            },
          },
        },
      },
      postMedias: {
        orderBy: {
          order: "asc" as const,
        },
      },
    },
  },
};
