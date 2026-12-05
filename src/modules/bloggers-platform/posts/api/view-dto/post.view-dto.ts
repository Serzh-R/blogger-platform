import { LikeStatus } from '../../../likes/domain/like-status.enum';

type PostViewDtoSql = {
   id: string;
   title: string;
   short_description: string;
   content: string;
   blog_id: string;
   created_at: Date;
   blog_name: string;
};

export class NewestLikeViewDto {
   addedAt: string;
   userId: string;
   login: string;
}

export class ExtendedLikesInfoViewDto {
   likesCount: number;
   dislikesCount: number;
   myStatus: LikeStatus;
   newestLikes: NewestLikeViewDto[];
}

export class PostViewDto {
   id: string;
   title: string;
   shortDescription: string;
   content: string;
   blogId: string;
   blogName: string;
   createdAt: string;
   extendedLikesInfo: ExtendedLikesInfoViewDto;

   static mapToView(
      post: PostViewDtoSql,
      /*newestLikes: NewestLikeViewDto[],
      myStatus: LikeStatus = LikeStatus.None,*/
   ): PostViewDto {
      const dto = new PostViewDto();

      dto.id = post.id;
      dto.title = post.title;
      dto.shortDescription = post.short_description;
      dto.content = post.content;
      dto.blogId = post.blog_id;
      dto.blogName = post.blog_name;
      dto.createdAt = post.created_at.toISOString();

      dto.extendedLikesInfo = {
         likesCount: 0,
         dislikesCount: 0,
         myStatus: LikeStatus.None,
         //myStatus,
         newestLikes: [],
         //newestLikes,
      };

      return dto;
   }
}
