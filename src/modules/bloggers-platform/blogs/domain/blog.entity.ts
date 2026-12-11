import { CreateBlogDomainDto } from './dto/create-blog.domain-dto';
import { UpdateBlogDomainDto } from './dto/update-blog.domain-dto';

export class Blog {
   name: string;
   description: string;
   websiteUrl: string;
   isMembership: boolean;

   createdAt: Date;
   updatedAt: Date;

   static createInstance(dto: CreateBlogDomainDto): Blog {
      const blog = new this();

      blog.name = dto.name;
      blog.description = dto.description;
      blog.websiteUrl = dto.websiteUrl;
      blog.isMembership = false;

      return blog;
   }

   update(dto: UpdateBlogDomainDto): void {
      this.name = dto.name;
      this.description = dto.description;
      this.websiteUrl = dto.websiteUrl;
   }
}
