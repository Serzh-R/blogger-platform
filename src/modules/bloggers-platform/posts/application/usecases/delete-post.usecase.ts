import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostsRepository } from '../../infrastructure/posts.repository';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { PostsQueryRepository } from '../../infrastructure/query/posts.query-repository';

export class DeletePostCommand {
   constructor(
      public readonly postId: string,
      public readonly blogId: string,
   ) {}
}

@CommandHandler(DeletePostCommand)
export class DeletePostUseCase implements ICommandHandler<
   DeletePostCommand,
   void
> {
   constructor(
      private readonly postsQueryRepository: PostsQueryRepository,
      private readonly postsRepository: PostsRepository,
   ) {}

   async execute({ postId, blogId }: DeletePostCommand): Promise<void> {
      const post = await this.postsQueryRepository.findById(postId);

      if (!post || post.blogId !== blogId) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Post not found',
         });
      }

      await this.postsRepository.delete(postId);
   }
}
