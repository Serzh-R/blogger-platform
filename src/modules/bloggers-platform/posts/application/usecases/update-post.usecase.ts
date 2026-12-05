import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostsRepository } from '../../infrastructure/posts.repository';
import { UpdatePostDto } from '../dto/update-post.dto';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';

export class UpdatePostCommand {
   constructor(
      public readonly postId: string,
      public readonly dto: UpdatePostDto,
   ) {}
}

@CommandHandler(UpdatePostCommand)
export class UpdatePostUseCase implements ICommandHandler<
   UpdatePostCommand,
   void
> {
   constructor(private readonly postsRepository: PostsRepository) {}

   async execute({ postId, dto }: UpdatePostCommand): Promise<void> {
      const updatePost = await this.postsRepository.update(postId, dto);

      if (!updatePost) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Post not found',
         });
      }
   }
}
