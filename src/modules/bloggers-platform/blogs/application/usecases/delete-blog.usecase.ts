import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BlogsRepository } from '../../infrastructure/blogs.repository';
import { DomainException } from '../../../../../core/exceptions/domain-exceptions';
import { DomainExceptionCode } from '../../../../../core/exceptions/domain-exception-codes';
import { BlogsQueryRepository } from '../../infrastructure/query/blogs.query-repository';

export class DeleteBlogCommand {
   constructor(public readonly blogId: string) {}
}

@CommandHandler(DeleteBlogCommand)
export class DeleteBlogUseCase implements ICommandHandler<
   DeleteBlogCommand,
   void
> {
   constructor(
      private readonly blogsQueryRepository: BlogsQueryRepository,
      private readonly blogsRepository: BlogsRepository,
   ) {}

   async execute({ blogId }: DeleteBlogCommand): Promise<void> {
      const blog = await this.blogsQueryRepository.findById(blogId);

      if (!blog) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Blog not found',
         });
      }

      const deleteBlog = await this.blogsRepository.delete(blogId);

      if (!deleteBlog) {
         throw new DomainException({
            code: DomainExceptionCode.NotFound,
            message: 'Blog not found',
         });
      }
   }
}
