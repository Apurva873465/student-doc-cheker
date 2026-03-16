import { motion } from "framer-motion";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { 
  useGetStudentProfile, 
  useGetApplicationStatus 
} from "@workspace/api-client-react";
import { 
  FileCheck2, 
  FileWarning, 
  ChevronRight, 
  AlertCircle,
  FilePlus2,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function Dashboard() {
  const { data: profile } = useGetStudentProfile();
  const { data: status, isLoading: statusLoading } = useGetApplicationStatus();

  // Abstract styling function for document cards based on status
  const getDocumentCardStyle = (uploaded: boolean, docStatus: string | null | undefined) => {
    if (!uploaded) return "border-dashed border-border bg-slate-50/50 hover:bg-slate-50";
    if (docStatus === 'verified') return "border-emerald-200 bg-emerald-50/30";
    if (docStatus === 'suspicious' || docStatus === 'rejected') return "border-red-200 bg-red-50/30";
    return "border-border bg-white hover-academic-shadow";
  };

  const getDocumentIcon = (uploaded: boolean, docStatus: string | null | undefined) => {
    if (!uploaded) return <FilePlus2 className="h-6 w-6 text-muted-foreground/50" />;
    if (docStatus === 'verified') return <FileCheck2 className="h-6 w-6 text-emerald-500" />;
    if (docStatus === 'suspicious' || docStatus === 'rejected') return <FileWarning className="h-6 w-6 text-destructive" />;
    return <Clock className="h-6 w-6 text-amber-500" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 sm:p-10 shadow-lg">
        {/* Background Image/Texture */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img 
            src={`${import.meta.env.BASE_URL}images/academic-hero.png`} 
            alt="Academic background" 
            className="w-full h-full object-cover mix-blend-overlay"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent z-0" />
        
        <div className="relative z-10 max-w-2xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-3 tracking-tight">
            Welcome back, {profile?.fullName.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-slate-300 text-lg sm:text-xl mb-6 font-light">
            Applying for {profile?.intendedProgram} in {profile?.destinationCountry}
          </p>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 mt-8">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-sm font-medium text-slate-300 mb-1 uppercase tracking-wider">Application Progress</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{status?.progressPercent || 0}%</span>
                  <span className="text-slate-400 text-sm">completed</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                  {status?.totalUploaded || 0} / {status?.totalRequired || 6} Documents
                </span>
              </div>
            </div>
            <Progress value={status?.progressPercent || 0} className="h-3 bg-slate-800/50" />
          </div>
        </div>
      </section>

      {/* Alerts Section */}
      {status?.missingDocuments && status.missingDocuments.length > 0 && (
        <Alert variant="destructive" className="bg-red-50/50 border-red-200 text-red-900">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="text-base font-semibold ml-2">Action Required</AlertTitle>
          <AlertDescription className="ml-2 mt-1">
            You are missing {status.missingDocuments.length} required documents. Please upload them to complete your application portfolio.
          </AlertDescription>
        </Alert>
      )}

      {/* Document Summary Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-serif font-bold text-foreground">Document Requirements</h2>
            <p className="text-muted-foreground text-sm">Upload and track your mandatory application files.</p>
          </div>
          <Link href="/documents">
            <Button variant="outline" className="hidden sm:flex rounded-xl bg-white hover:bg-slate-50">
              Manage All <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {statusLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 rounded-2xl bg-slate-100 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {status?.documentSummary.map((doc, index) => (
              <motion.div
                key={doc.documentType}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className={cn(
                  "h-full rounded-2xl transition-all duration-200", 
                  getDocumentCardStyle(doc.uploaded, doc.status)
                )}>
                  <CardHeader className="p-5 pb-3 flex flex-row items-start justify-between space-y-0">
                    <div className="space-y-1.5">
                      <CardTitle className="text-base font-semibold leading-tight">
                        {doc.label}
                      </CardTitle>
                      {doc.uploaded ? (
                        <StatusBadge status={doc.status} />
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-xs font-medium border border-slate-200">
                          Not Uploaded
                        </span>
                      )}
                    </div>
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 flex-shrink-0">
                      {getDocumentIcon(doc.uploaded, doc.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="p-5 pt-0">
                    {!doc.uploaded && (
                      <Link href={`/documents?upload=${doc.documentType}`}>
                        <Button variant="link" size="sm" className="h-8 px-0 text-primary hover:no-underline hover:text-primary/80 mt-2">
                          <FilePlus2 className="h-3.5 w-3.5 mr-1.5" /> Upload Now
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
