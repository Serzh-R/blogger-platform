import { CreateBlogDomainDto } from './dto/create-blog.domain-dto';
import { UpdateBlogDomainDto } from './dto/update-blog.domain-dto';
import {
   Column,
   CreateDateColumn,
   Entity,
   PrimaryGeneratedColumn,
   UpdateDateColumn,
} from 'typeorm';

@Entity('blogs')
export class Blog {
   @PrimaryGeneratedColumn('uuid')
   id: string;

   @Column({ type: 'varchar', length: 15, collation: 'C' })
   name: string;

   @Column({ type: 'varchar', length: 500 })
   description: string;

   @Column({ name: 'website_url', type: 'varchar', length: 100 })
   websiteUrl: string;

   @Column({ name: 'is_membership', type: 'boolean', default: false })
   isMembership: boolean;

   @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
   createdAt: Date;

   @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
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
