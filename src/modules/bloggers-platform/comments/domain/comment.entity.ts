import type { CreateCommentDomainDto } from './dto/create-comment.domain-dto';
import type { UpdateCommentDomainDto } from './dto/update-comment.domain-dto';

export class CommentatorInfo {
   userId: string;
   userLogin: string;
}

export class Comment {
   content: string;
   commentatorInfo: CommentatorInfo;
   postId: string;
   likesCount: number;
   dislikesCount: number;

   createdAt: Date;
   updatedAt: Date;

   static createInstance(dto: CreateCommentDomainDto): Comment {
      const comment = new this();

      comment.content = dto.content;
      comment.commentatorInfo = {
         userId: dto.userId,
         userLogin: dto.userLogin,
      };
      comment.postId = dto.postId;
      comment.likesCount = 0;
      comment.dislikesCount = 0;

      return comment;
   }

   update(dto: UpdateCommentDomainDto): void {
      this.content = dto.content;
   }
}
