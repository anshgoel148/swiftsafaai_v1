import { useState, useEffect } from "react";
import { Sparkles, Phone, MapPin, User, Briefcase, Shield, CheckCircle2, Clock, Navigation, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { getAPIBase, checkHealth, fetchWithTimeout } from "@/lib/api";
import { MockProvider } from "@/lib/mockProvider";
import type { Job, Worker, TaskType, Locality, JobStatus } from "@shared/schema";
import { TASK_TYPES, LOCALITIES, JOB_STATUSES } from "@shared/schema";

// Initialize mock provider
const mockProvider = new MockProvider();

export default function SwiftSafaai() {
  const [apiBase, setApiBase] = useState<string>("");
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [isCheckingHealth, setIsCheckingHealth] = useState<boolean>(true);

  useEffect(() => {
    const base = getAPIBase();
    setApiBase(base);
    
    checkHealth(base).then(online => {
      setIsOnline(online);
      setIsCheckingHealth(false);
    });
  }, []);

  const displayApiBase = apiBase.replace(/^https?:\/\//, '');

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border backdrop-blur-lg bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-primary flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">SwiftSafaai</h1>
                <p className="text-xs text-muted-foreground">Lightning-fast cleaning</p>
              </div>
            </div>
            
            <Badge 
              variant={isOnline ? "default" : "secondary"} 
              className="flex items-center gap-2 px-4 py-2"
              data-testid="badge-connection-status"
            >
              <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-primary-foreground animate-pulse' : 'bg-destructive'}`} />
              {isCheckingHealth ? (
                <span className="text-xs font-medium">Checking...</span>
              ) : isOnline ? (
                <span className="text-xs font-medium">Online @ {displayApiBase}</span>
              ) : (
                <span className="text-xs font-medium">Offline mock mode</span>
              )}
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <Tabs defaultValue="customer" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8 bg-card/50 backdrop-blur-md p-1 rounded-2xl border border-card-border">
            <TabsTrigger value="customer" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-customer">
              Customer
            </TabsTrigger>
            <TabsTrigger value="worker" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-worker">
              Worker
            </TabsTrigger>
            <TabsTrigger value="dispatcher" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-dispatcher">
              Dispatcher
            </TabsTrigger>
            <TabsTrigger value="tests" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground" data-testid="tab-tests">
              Tests
            </TabsTrigger>
          </TabsList>

          <TabsContent value="customer" className="mt-0">
            <CustomerTab isOnline={isOnline} apiBase={apiBase} />
          </TabsContent>

          <TabsContent value="worker" className="mt-0">
            <WorkerTab isOnline={isOnline} apiBase={apiBase} />
          </TabsContent>

          <TabsContent value="dispatcher" className="mt-0">
            <DispatcherTab isOnline={isOnline} apiBase={apiBase} />
          </TabsContent>

          <TabsContent value="tests" className="mt-0">
            <TestsTab isOnline={isOnline} apiBase={apiBase} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Customer Tab Component
function CustomerTab({ isOnline, apiBase }: { isOnline: boolean; apiBase: string }) {
  const [step, setStep] = useState<"booking" | "otp" | "tracking">("booking");
  const [formData, setFormData] = useState({
    taskType: "" as TaskType | "",
    locality: "" as Locality | "",
    customerName: "",
    customerPhone: "",
    address: "",
  });
  const [otp, setOtp] = useState("");
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRecentJobs();
    // Poll for job updates when tracking
    if (step === "tracking" && currentJobId) {
      const interval = setInterval(() => {
        loadCurrentJob(currentJobId);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [step, currentJobId, isOnline]);

  const loadRecentJobs = async () => {
    try {
      const jobs = isOnline
        ? await fetchAPI<Job[]>(`${apiBase}/api/jobs`)
        : await mockProvider.getJobs();
      setRecentJobs(jobs.slice(0, 6));
    } catch (err) {
      console.error("Failed to load recent jobs:", err);
    }
  };

  const loadCurrentJob = async (jobId: string) => {
    try {
      const job = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs/${jobId}`)
        : await mockProvider.getJob(jobId);
      if (job) setCurrentJob(job);
    } catch (err) {
      console.error("Failed to load current job:", err);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const job = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs`, {
            method: "POST",
            body: JSON.stringify(formData),
          })
        : await mockProvider.createJob(formData as any);

      setCurrentJobId(job.id);
      setCurrentJob(job);
      setStep("otp");
    } catch (err: any) {
      setError(err.message || "Failed to create booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOTPValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = isOnline
        ? await fetchAPI<{ valid: boolean }>(`${apiBase}/api/validate-otp`, {
            method: "POST",
            body: JSON.stringify({ phone: formData.customerPhone, otp }),
          })
        : await mockProvider.validateOTP({ phone: formData.customerPhone, otp });

      if (result.valid) {
        setStep("tracking");
        if (currentJobId) loadCurrentJob(currentJobId);
      } else {
        setError("Invalid OTP. Demo OTP is: 2025");
      }
    } catch (err: any) {
      setError(err.message || "OTP validation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewBooking = () => {
    setStep("booking");
    setFormData({
      taskType: "",
      locality: "",
      customerName: "",
      customerPhone: "",
      address: "",
    });
    setOtp("");
    setCurrentJobId(null);
    setCurrentJob(null);
    setError(null);
    loadRecentJobs();
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      {step === "booking" && (
        <div className="text-center space-y-4 py-12">
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Cleaning at your door in 20 minutes
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional cleaning services delivered instantly. Book now and get your space sparkling clean.
          </p>
        </div>
      )}

      {/* Booking Form */}
      {step === "booking" && (
        <div className="max-w-md mx-auto">
          <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-8 space-y-6">
            <h3 className="text-xl font-semibold">Book a Service</h3>
            <form onSubmit={handleBooking} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="taskType">Service Type</Label>
                <Select
                  value={formData.taskType}
                  onValueChange={(value) => setFormData({ ...formData, taskType: value as TaskType })}
                  required
                >
                  <SelectTrigger id="taskType" className="bg-background/50" data-testid="select-task-type">
                    <SelectValue placeholder="Choose a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TASK_TYPES).map(([key, { label, price }]) => (
                      <SelectItem key={key} value={key}>
                        {label} - ₹{price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locality">Locality</Label>
                <Select
                  value={formData.locality}
                  onValueChange={(value) => setFormData({ ...formData, locality: value as Locality })}
                  required
                >
                  <SelectTrigger id="locality" className="bg-background/50" data-testid="select-locality">
                    <SelectValue placeholder="Select locality" />
                  </SelectTrigger>
                  <SelectContent>
                    {LOCALITIES.map((loc) => (
                      <SelectItem key={loc} value={loc}>
                        {loc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerName">Name</Label>
                <Input
                  id="customerName"
                  placeholder="Your name"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="bg-background/50"
                  required
                  data-testid="input-customer-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input
                  id="customerPhone"
                  placeholder="10-digit mobile number"
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="bg-background/50"
                  required
                  pattern="[0-9]{10}"
                  data-testid="input-customer-phone"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Complete address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="bg-background/50"
                  required
                  data-testid="input-customer-address"
                />
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-submit-booking">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating booking...
                  </>
                ) : (
                  "Book Now"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* OTP Gate */}
      {step === "otp" && (
        <div className="max-w-md mx-auto">
          <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Phone className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Verify Your Number</h3>
              <p className="text-sm text-muted-foreground">
                Enter the OTP sent to {formData.customerPhone}
                <br />
                <span className="text-xs text-primary">Demo OTP: 2025</span>
              </p>
            </div>
            <form onSubmit={handleOTPValidation} className="space-y-4">
              <Input
                placeholder="Enter 4-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="text-center text-2xl tracking-widest bg-background/50"
                maxLength={4}
                pattern="[0-9]{4}"
                required
                data-testid="input-otp"
              />

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-verify-otp">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Verify OTP"
                )}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Tracking Screen */}
      {step === "tracking" && currentJob && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold">Tracking Your Service</h3>
              <StatusPill status={currentJob.status} />
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Briefcase className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Service</p>
                  <p className="font-medium">
                    {TASK_TYPES[currentJob.taskType].label} - ₹{TASK_TYPES[currentJob.taskType].price}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{currentJob.locality}</p>
                  <p className="text-sm text-muted-foreground">{currentJob.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium">{currentJob.customerName}</p>
                  <p className="text-sm text-muted-foreground">{currentJob.customerPhone}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <StatusTimeline status={currentJob.status} />
            </div>

            <Button onClick={handleNewBooking} variant="outline" className="w-full" data-testid="button-new-booking">
              Book Another Service
            </Button>
          </div>
        </div>
      )}

      {/* Recent Requests */}
      {step === "booking" && recentJobs.length > 0 && (
        <div className="max-w-4xl mx-auto">
          <h3 className="text-lg font-semibold mb-4">Recent Requests</h3>
          <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background/50 border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Service</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Locality</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentJobs.map((job) => (
                    <tr key={job.id} className="hover-elevate">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{job.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{TASK_TYPES[job.taskType].label}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{job.locality}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusPill status={job.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Worker Tab Component
function WorkerTab({ isOnline, apiBase }: { isOnline: boolean; apiBase: string }) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [currentWorker, setCurrentWorker] = useState<Worker | null>(null);
  const [nearbyJobs, setNearbyJobs] = useState<Job[]>([]);
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);

  useEffect(() => {
    loadWorkers();
  }, [isOnline]);

  useEffect(() => {
    if (selectedWorkerId) {
      const worker = workers.find((w) => w.id === selectedWorkerId);
      setCurrentWorker(worker || null);
      loadJobs();
      
      // Poll for updates
      const interval = setInterval(loadJobs, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedWorkerId, isOnline]);

  const loadWorkers = async () => {
    try {
      const data = isOnline
        ? await fetchAPI<Worker[]>(`${apiBase}/api/workers`)
        : await mockProvider.getWorkers();
      setWorkers(data);
      if (data.length > 0 && !selectedWorkerId) {
        setSelectedWorkerId(data[0].id);
      }
    } catch (err) {
      console.error("Failed to load workers:", err);
    }
  };

  const loadJobs = async () => {
    if (!currentWorker) return;

    try {
      const jobs = isOnline
        ? await fetchAPI<Job[]>(`${apiBase}/api/jobs`)
        : await mockProvider.getJobs();

      const nearby = jobs.filter(
        (j) => j.locality === currentWorker.locality && j.status === "NEW" && !j.workerId
      );
      const active = jobs.filter((j) => j.workerId === currentWorker.id && j.status !== "COMPLETED");

      setNearbyJobs(nearby);
      setActiveJobs(active);
    } catch (err) {
      console.error("Failed to load jobs:", err);
    }
  };

  const toggleOnline = async () => {
    if (!currentWorker) return;

    try {
      const updated = isOnline
        ? await fetchAPI<Worker>(`${apiBase}/api/workers/${currentWorker.id}`, {
            method: "PATCH",
            body: JSON.stringify({ online: !currentWorker.online }),
          })
        : await mockProvider.updateWorker(currentWorker.id, { online: !currentWorker.online });

      if (updated) {
        setCurrentWorker(updated);
        setWorkers(workers.map((w) => (w.id === updated.id ? updated : w)));
      }
    } catch (err) {
      console.error("Failed to toggle online status:", err);
    }
  };

  const acceptJob = async (jobId: string) => {
    if (!currentWorker) return;

    try {
      const updated = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs/${jobId}`, {
            method: "PATCH",
            body: JSON.stringify({ workerId: currentWorker.id, status: "ASSIGNED" }),
          })
        : await mockProvider.updateJob(jobId, { workerId: currentWorker.id, status: "ASSIGNED" });

      if (updated) {
        loadJobs();
      }
    } catch (err) {
      console.error("Failed to accept job:", err);
    }
  };

  const progressJob = async (jobId: string, currentStatus: JobStatus) => {
    const statusFlow: JobStatus[] = ["NEW", "ASSIGNED", "ENROUTE", "ARRIVED", "IN_PROGRESS", "COMPLETED"];
    const currentIndex = statusFlow.indexOf(currentStatus);
    const nextStatus = statusFlow[currentIndex + 1];

    if (!nextStatus) return;

    try {
      const updated = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs/${jobId}`, {
            method: "PATCH",
            body: JSON.stringify({ status: nextStatus }),
          })
        : await mockProvider.updateJob(jobId, { status: nextStatus });

      if (updated) {
        loadJobs();
      }
    } catch (err) {
      console.error("Failed to progress job:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Worker Selection and Status */}
      <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="workerSelect" className="mb-2 block">Select Worker</Label>
            <Select value={selectedWorkerId} onValueChange={setSelectedWorkerId}>
              <SelectTrigger id="workerSelect" className="bg-background/50" data-testid="select-worker">
                <SelectValue placeholder="Choose worker" />
              </SelectTrigger>
              <SelectContent>
                {workers.map((worker) => (
                  <SelectItem key={worker.id} value={worker.id}>
                    {worker.name} - {worker.locality}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {currentWorker && (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-semibold text-lg">
                  {currentWorker.online ? (
                    <span className="text-primary">Online</span>
                  ) : (
                    <span className="text-muted-foreground">Offline</span>
                  )}
                </p>
              </div>
              <Button
                onClick={toggleOnline}
                variant={currentWorker.online ? "destructive" : "default"}
                data-testid="button-toggle-online"
              >
                {currentWorker.online ? "Go Offline" : "Go Online"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Nearby Requests */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Nearby Requests</h3>
          <div className="space-y-3">
            {nearbyJobs.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-8 text-center">
                <p className="text-muted-foreground">No nearby requests</p>
              </div>
            ) : (
              nearbyJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6 space-y-4 hover-elevate"
                  data-testid={`card-nearby-job-${job.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h4 className="font-semibold">{TASK_TYPES[job.taskType].label}</h4>
                      <p className="text-2xl font-bold text-primary">₹{TASK_TYPES[job.taskType].price}</p>
                    </div>
                    <StatusPill status={job.status} />
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{job.locality}</span>
                    </div>
                    <p className="text-muted-foreground">{job.address}</p>
                  </div>
                  <Button
                    onClick={() => acceptJob(job.id)}
                    className="w-full"
                    disabled={!currentWorker?.online}
                    data-testid={`button-accept-job-${job.id}`}
                  >
                    Accept Job
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Active Jobs */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">My Active Jobs</h3>
          <div className="space-y-3">
            {activeJobs.length === 0 ? (
              <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-8 text-center">
                <p className="text-muted-foreground">No active jobs</p>
              </div>
            ) : (
              activeJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6 space-y-4 hover-elevate"
                  data-testid={`card-active-job-${job.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h4 className="font-semibold">{TASK_TYPES[job.taskType].label}</h4>
                      <p className="text-xl font-bold text-primary">₹{TASK_TYPES[job.taskType].price}</p>
                    </div>
                    <StatusPill status={job.status} />
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-4 h-4" />
                      <span>{job.customerName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{job.customerPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{job.address}</span>
                    </div>
                  </div>
                  {job.status !== "COMPLETED" && (
                    <Button
                      onClick={() => progressJob(job.id, job.status)}
                      variant="outline"
                      className="w-full"
                      data-testid={`button-progress-job-${job.id}`}
                    >
                      Progress to {getNextStatusLabel(job.status)}
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Dispatcher Tab Component
function DispatcherTab({ isOnline, apiBase }: { isOnline: boolean; apiBase: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLocality, setFilterLocality] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, [isOnline]);

  const loadData = async () => {
    try {
      const [jobsData, workersData] = await Promise.all([
        isOnline ? fetchAPI<Job[]>(`${apiBase}/api/jobs`) : mockProvider.getJobs(),
        isOnline ? fetchAPI<Worker[]>(`${apiBase}/api/workers`) : mockProvider.getWorkers(),
      ]);
      setJobs(jobsData);
      setWorkers(workersData);
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.customerPhone.includes(searchTerm);

    const matchesLocality = filterLocality === "all" || job.locality === filterLocality;
    const matchesStatus = filterStatus === "all" || job.status === filterStatus;

    return matchesSearch && matchesLocality && matchesStatus;
  });

  const assignWorker = async (jobId: string, workerId: string) => {
    try {
      const updated = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs/${jobId}`, {
            method: "PATCH",
            body: JSON.stringify({ workerId, status: "ASSIGNED" }),
          })
        : await mockProvider.updateJob(jobId, { workerId, status: "ASSIGNED" });

      if (updated) {
        loadData();
      }
    } catch (err) {
      console.error("Failed to assign worker:", err);
    }
  };

  const autoAssignNewest = async () => {
    const newestUnassigned = jobs.find((j) => !j.workerId && j.status === "NEW");
    if (!newestUnassigned) return;

    try {
      const result = isOnline
        ? await fetchAPI<any>(`${apiBase}/api/auto-assign/${newestUnassigned.id}`, { method: "POST" })
        : await mockProvider.autoAssign(newestUnassigned.id);

      if (result.success) {
        loadData();
      }
    } catch (err) {
      console.error("Failed to auto-assign:", err);
    }
  };

  const addDemoJob = async () => {
    const demoJob = {
      taskType: "sweepmop" as TaskType,
      locality: LOCALITIES[Math.floor(Math.random() * LOCALITIES.length)],
      customerName: "Demo Customer",
      customerPhone: "9999999999",
      address: "123 Demo Street",
    };

    try {
      const created = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs`, {
            method: "POST",
            body: JSON.stringify(demoJob),
          })
        : await mockProvider.createJob(demoJob);

      if (created) {
        loadData();
      }
    } catch (err) {
      console.error("Failed to create demo job:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="search" className="mb-2 block">Search</Label>
            <Input
              id="search"
              placeholder="Search by ID, name, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-background/50"
              data-testid="input-search"
            />
          </div>
          <div>
            <Label htmlFor="filterLocality" className="mb-2 block">Locality</Label>
            <Select value={filterLocality} onValueChange={setFilterLocality}>
              <SelectTrigger id="filterLocality" className="bg-background/50" data-testid="select-filter-locality">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Localities</SelectItem>
                {LOCALITIES.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="filterStatus" className="mb-2 block">Status</Label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger id="filterStatus" className="bg-background/50" data-testid="select-filter-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {JOB_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status.toLowerCase().replace('_', ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 flex-wrap">
        <Button onClick={addDemoJob} variant="outline" data-testid="button-add-demo-job">
          Add Demo Job
        </Button>
        <Button onClick={autoAssignNewest} variant="outline" data-testid="button-auto-assign">
          Auto-assign Newest
        </Button>
        <Button onClick={loadData} variant="outline" data-testid="button-refresh">
          Refresh
        </Button>
      </div>

      {/* Jobs Table */}
      <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background/50 border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Service</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Locality</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Worker</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Assign</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredJobs.map((job) => (
                <tr key={job.id} className="hover-elevate" data-testid={`row-job-${job.id}`}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{job.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {TASK_TYPES[job.taskType].label}
                    <br />
                    <span className="text-primary font-semibold">₹{TASK_TYPES[job.taskType].price}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {job.customerName}
                    <br />
                    <span className="text-muted-foreground">{job.customerPhone}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{job.locality}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusPill status={job.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {job.workerId ? workers.find((w) => w.id === job.workerId)?.name || job.workerId : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Select
                      value={job.workerId || ""}
                      onValueChange={(value) => assignWorker(job.id, value)}
                      disabled={job.status === "COMPLETED"}
                    >
                      <SelectTrigger className="w-[180px] bg-background/50" data-testid={`select-assign-worker-${job.id}`}>
                        <SelectValue placeholder="Assign..." />
                      </SelectTrigger>
                      <SelectContent>
                        {workers.map((worker) => (
                          <SelectItem key={worker.id} value={worker.id}>
                            {worker.name} ({worker.locality})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Tests Tab Component
function TestsTab({ isOnline, apiBase }: { isOnline: boolean; apiBase: string }) {
  const [logs, setLogs] = useState<Array<{ timestamp: string; test: string; result: "PASS" | "FAIL"; message: string }>>([]);

  const addLog = (test: string, result: "PASS" | "FAIL", message: string) => {
    setLogs((prev) => [
      { timestamp: new Date().toLocaleTimeString(), test, result, message },
      ...prev,
    ]);
  };

  const testHealth = async () => {
    try {
      if (isOnline) {
        const response = await fetchWithTimeout(`${apiBase}/healthz`);
        const data = await response.json();
        addLog("API Health", "PASS", `Status: ${data.status}, Timestamp: ${data.timestamp}`);
      } else {
        const data = await mockProvider.healthz();
        addLog("API Health", "PASS", `Status: ${data.status}, Timestamp: ${data.timestamp}`);
      }
    } catch (err: any) {
      addLog("API Health", "FAIL", err.message);
    }
  };

  const testCreateWorker = async () => {
    try {
      const newWorker = {
        name: "Test Worker",
        phone: "8888888888",
        locality: LOCALITIES[0],
        online: true,
      };

      const worker = isOnline
        ? await fetchAPI<Worker>(`${apiBase}/api/workers`, {
            method: "POST",
            body: JSON.stringify(newWorker),
          })
        : await mockProvider.createWorker(newWorker);

      addLog("Create Worker", "PASS", `Created worker: ${worker.id} - ${worker.name}`);
    } catch (err: any) {
      addLog("Create Worker", "FAIL", err.message);
    }
  };

  const testCreateJob = async () => {
    try {
      const newJob = {
        taskType: "bathroom" as TaskType,
        locality: LOCALITIES[1],
        customerName: "Test Customer",
        customerPhone: "7777777777",
        address: "Test Address 123",
      };

      const job = isOnline
        ? await fetchAPI<Job>(`${apiBase}/api/jobs`, {
            method: "POST",
            body: JSON.stringify(newJob),
          })
        : await mockProvider.createJob(newJob);

      addLog("Create Job", "PASS", `Created job: ${job.id} - ${TASK_TYPES[job.taskType].label}`);
    } catch (err: any) {
      addLog("Create Job", "FAIL", err.message);
    }
  };

  const testListJobs = async () => {
    try {
      const jobs = isOnline
        ? await fetchAPI<Job[]>(`${apiBase}/api/jobs`)
        : await mockProvider.getJobs();

      addLog("List Jobs", "PASS", `Retrieved ${jobs.length} jobs`);
    } catch (err: any) {
      addLog("List Jobs", "FAIL", err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6 space-y-4">
        <h3 className="text-lg font-semibold">API Tests</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button onClick={testHealth} variant="outline" data-testid="button-test-health">
            API Health
          </Button>
          <Button onClick={testCreateWorker} variant="outline" data-testid="button-test-create-worker">
            Create Worker
          </Button>
          <Button onClick={testCreateJob} variant="outline" data-testid="button-test-create-job">
            Create Job
          </Button>
          <Button onClick={testListJobs} variant="outline" data-testid="button-test-list-jobs">
            List Jobs
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-card-border bg-card/50 backdrop-blur-md p-6">
        <h3 className="text-lg font-semibold mb-4">Test Logs</h3>
        <div className="space-y-2 max-h-[500px] overflow-y-auto font-mono text-sm">
          {logs.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No tests run yet</p>
          ) : (
            logs.map((log, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border ${
                  log.result === "PASS"
                    ? "bg-primary/10 border-primary/20 text-primary"
                    : "bg-destructive/10 border-destructive/20 text-destructive"
                }`}
                data-testid={`log-entry-${index}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold">{log.test}</span>
                  <span className="text-xs opacity-70">{log.timestamp}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={log.result === "PASS" ? "default" : "destructive"} className="text-xs">
                    {log.result}
                  </Badge>
                  <span className="text-xs opacity-90">{log.message}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// Utility Components
function StatusPill({ status }: { status: JobStatus }) {
  const statusConfig = {
    NEW: { label: "new", className: "bg-secondary text-secondary-foreground" },
    ASSIGNED: { label: "assigned", className: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
    ENROUTE: { label: "enroute", className: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
    ARRIVED: { label: "arrived", className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
    IN_PROGRESS: { label: "in progress", className: "bg-primary/20 text-primary border-primary/30" },
    COMPLETED: { label: "completed", className: "bg-green-500/20 text-green-400 border-green-500/30" },
  };

  const config = statusConfig[status];

  return (
    <Badge variant="outline" className={`${config.className} font-semibold text-xs`} data-testid={`status-${status.toLowerCase()}`}>
      {config.label}
    </Badge>
  );
}

function StatusTimeline({ status }: { status: JobStatus }) {
  const steps = [
    { key: "NEW", label: "Booking Confirmed", icon: CheckCircle2 },
    { key: "ASSIGNED", label: "Worker Assigned", icon: User },
    { key: "ENROUTE", label: "Worker En Route", icon: Navigation },
    { key: "ARRIVED", label: "Worker Arrived", icon: MapPin },
    { key: "IN_PROGRESS", label: "Service in Progress", icon: Clock },
    { key: "COMPLETED", label: "Service Completed", icon: CheckCheck },
  ];

  const currentIndex = JOB_STATUSES.indexOf(status);

  return (
    <div className="space-y-4">
      {steps.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const Icon = step.icon;

        return (
          <div key={step.key} className="flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                isCompleted
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className={`font-medium ${isCurrent ? "text-primary" : isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                {step.label}
              </p>
            </div>
            {isCurrent && (
              <Badge variant="default" className="animate-pulse">
                Current
              </Badge>
            )}
          </div>
        );
      })}
    </div>
  );
}

function getNextStatusLabel(status: JobStatus): string {
  const flow: Record<JobStatus, string> = {
    NEW: "Assigned",
    ASSIGNED: "En Route",
    ENROUTE: "Arrived",
    ARRIVED: "In Progress",
    IN_PROGRESS: "Completed",
    COMPLETED: "Completed",
  };
  return flow[status];
}

// Helper function for API calls
async function fetchAPI<T>(url: string, options?: { method?: string; body?: string }): Promise<T> {
  const response = await fetchWithTimeout(url, {
    method: options?.method || "GET",
    headers: {
      "Content-Type": "application/json",
    },
    body: options?.body,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "API request failed");
  }

  return response.json();
}
