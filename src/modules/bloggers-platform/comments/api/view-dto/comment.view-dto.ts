import { LikeStatus } from '../../../likes/domain/like-status.enum';

type CommentViewDtoSql = {
   id: string;
   content: string;
   user_id: string;
   user_login: string;
   post_id: string;
   created_at: Date;
   updated_at: Date;
};

export class CommentatorInfoViewDto {
   userId: string;
   userLogin: string;
}

export class LikesInfoViewDto {
   likesCount: number;
   dislikesCount: number;
   myStatus: LikeStatus;
}

export class CommentViewDto {
   id: string;
   content: string;
   commentatorInfo: CommentatorInfoViewDto;
   createdAt: string;
   likesInfo: LikesInfoViewDto;

   static mapToView(
      comment: CommentViewDtoSql,
      myStatus: LikeStatus = LikeStatus.None,
      likesCount: number = 0,
      dislikesCount: number = 0,
   ): CommentViewDto {
      const dto = new CommentViewDto();

      dto.id = comment.id;
      dto.content = comment.content;
      dto.commentatorInfo = {
         userId: comment.user_id,
         userLogin: comment.user_login,
      };
      dto.createdAt = comment.created_at.toISOString();

      dto.likesInfo = {
         likesCount: likesCount,
         dislikesCount: dislikesCount,
         myStatus,
      };

      return dto;
   }
}
