import { LikeStatus } from './like-status.enum';
import type { CreateLikeDomainDto } from './dto/create-like.domain-dto';

export class Like {
   createdAt: Date;
   status: LikeStatus.Like | LikeStatus.Dislike;
   authorId: string;
   authorLogin: string;
   parentId: string;

   static createInstance(dto: CreateLikeDomainDto): Like {
      const like = new this();

      like.status = dto.status;
      like.authorId = dto.authorId;
      like.authorLogin = dto.authorLogin;
      like.parentId = dto.parentId;
      like.createdAt = new Date();

      return like;
   }

   updateStatus(status: LikeStatus.Like | LikeStatus.Dislike): void {
      this.status = status;

      this.createdAt = new Date();
   }
}
