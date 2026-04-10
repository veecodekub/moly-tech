import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  Globe,
  Smartphone,
  Settings,
  Cloud,
  Palette,
  Bot,
  type LucideIcon,
} from "lucide-react";

const services: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Web Development",
    description:
      "Modern, responsive websites and web applications built with the latest technologies like Next.js, React, and TypeScript.",
    icon: Globe,
  },
  {
    title: "Mobile Apps",
    description:
      "Cross-platform mobile applications for iOS and Android using React Native and Flutter.",
    icon: Smartphone,
  },
  {
    title: "Custom Software",
    description:
      "Tailored software solutions designed to streamline your business processes and drive growth.",
    icon: Settings,
  },
  {
    title: "Cloud & DevOps",
    description:
      "Scalable cloud infrastructure, CI/CD pipelines, and DevOps consulting for reliable deployments.",
    icon: Cloud,
  },
  {
    title: "UI/UX Design",
    description:
      "User-centered design that creates intuitive, beautiful interfaces your customers will love.",
    icon: Palette,
  },
  {
    title: "AI & Automation",
    description:
      "Leverage artificial intelligence and automation to optimize workflows and unlock new capabilities.",
    icon: Bot,
  },
];

const techStack = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "Go",
  "AWS",
  "Docker",
  "Kubernetes",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "GraphQL",
  "Tailwind CSS",
  "Flutter",
  "React Native",
];

const stats = [
  { value: "50+", label: "Projects Delivered" },
  { value: "30+", label: "Happy Clients" },
  { value: "10+", label: "Team Members" },
  { value: "5+", label: "Years Experience" },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight">
              Moly<span className="text-primary/70">Tech</span>
            </span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#services"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Services
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              About
            </a>
            <a
              href="#tech"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Tech Stack
            </a>
            <a
              href="#contact"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Contact
            </a>
          </div>
          <a
            href="#contact"
            className={cn(buttonVariants({ variant: "default", size: "default" }))}
          >
            Get in Touch
          </a>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 sm:py-32 lg:py-40">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(45%_40%_at_50%_60%,hsl(var(--primary)/0.08),transparent)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="secondary" className="mb-6">
                Software House
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                We Build{" "}
                <span className="bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                  Digital Solutions
                </span>{" "}
                That Matter
              </h1>
              <p className="mt-6 text-lg leading-8 text-muted-foreground sm:text-xl">
                Moly Tech is a software house dedicated to crafting innovative,
                scalable, and reliable software. From web and mobile apps to
                cloud infrastructure, we turn your vision into reality.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <a
                  href="#contact"
                  className={cn(buttonVariants({ variant: "default", size: "lg" }))}
                >
                  Start Your Project
                </a>
                <a
                  href="#services"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
                >
                  Our Services
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-y bg-muted/50 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Our Services
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                End-to-end software development services to help your business
                thrive in the digital age.
              </p>
            </div>
            <div className="mx-auto mt-16 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <Card
                  key={service.title}
                  className="transition-shadow hover:shadow-lg"
                >
                  <CardHeader>
                    <service.icon className="mb-2 size-8 text-primary" aria-hidden="true" />
                    <CardTitle>{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="border-y bg-muted/30 py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-2 lg:items-center">
              <div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  About Moly Tech
                </h2>
                <p className="mt-6 text-lg leading-8 text-muted-foreground">
                  We are a passionate team of developers, designers, and
                  strategists who believe technology should solve real problems.
                  Founded with the mission to deliver high-quality software
                  solutions, Moly Tech partners with businesses of all sizes to
                  bring their ideas to life.
                </p>
                <p className="mt-4 text-lg leading-8 text-muted-foreground">
                  Our approach combines technical excellence with deep
                  understanding of your business needs. We don&apos;t just write
                  code &mdash; we build products that drive results.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Our Mission</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      To empower businesses with innovative technology solutions
                      that are reliable, scalable, and built to last.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Our Values</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-muted-foreground">
                      <li>Quality over quantity</li>
                      <li>Transparent communication</li>
                      <li>Continuous improvement</li>
                      <li>Client-first mindset</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section id="tech" className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Our Tech Stack
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                We work with modern, proven technologies to deliver the best
                results for your project.
              </p>
            </div>
            <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-center gap-3">
              {techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant="outline"
                  className="px-4 py-2 text-sm"
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </section>

        {/* CTA / Contact Section */}
        <section id="contact" className="border-t bg-muted/30 py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Let&apos;s Build Something Great
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Have a project in mind? We&apos;d love to hear about it. Reach
                out and let&apos;s discuss how we can help.
              </p>
              <Separator className="mx-auto my-8 max-w-xs" />
              <div className="flex flex-col items-center gap-4">
                <p className="text-lg font-medium">Get in touch</p>
                <p className="text-muted-foreground">
                  contact@molytech.dev
                </p>
                <a
                  href="mailto:contact@molytech.dev"
                  className={cn(buttonVariants({ variant: "default", size: "lg" }))}
                >
                  Send Us an Email
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Moly Tech. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a
                href="#services"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Services
              </a>
              <a
                href="#about"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                About
              </a>
              <a
                href="#contact"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
