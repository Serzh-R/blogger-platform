import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Blog } from '../../domain/blog.entity';
import { CreateBlogDomainDto } from '../../domain/dto/create-blog.domain-dto';
import { BlogsRepository } from '../../infrastructure/blogs.repository';

export class CreateBlogCommand {
   constructor(public readonly dto: CreateBlogDomainDto) {}
}

@CommandHandler(CreateBlogCommand)
export class CreateBlogUseCase implements ICommandHandler<
   CreateBlogCommand,
   string
> {
   constructor(private readonly blogsRepository: BlogsRepository) {}

   async execute({ dto }: CreateBlogCommand): Promise<string> {
      const blog = Blog.createInstance(dto);

      return this.blogsRepository.create(blog);
   }
}
