import { LikeStatus } from '../../../likes/domain/like-status.enum';
import { Post } from '../../domain/post.entity';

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
      post: Post,
      myStatus: LikeStatus = LikeStatus.None,
      likesCount: number = 0,
      dislikesCount: number = 0,
      newestLikes: NewestLikeViewDto[] = [],
   ): PostViewDto {
      const dto = new PostViewDto();

      dto.id = post.id;
      dto.title = post.title;
      dto.shortDescription = post.shortDescription;
      dto.content = post.content;
      dto.blogId = post.blogId;
      dto.blogName = post.blog.name;
      dto.createdAt = post.createdAt.toISOString();

      dto.extendedLikesInfo = {
         myStatus,
         likesCount,
         dislikesCount,
         newestLikes,
      };

      return dto;
   }
}
