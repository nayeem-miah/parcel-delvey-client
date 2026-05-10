/* eslint-disable @typescript-eslint/no-explicit-any */
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { useCancelParcelMutation, useMyParcelQuery } from "@/redux/features/parcel/parcelApi"
import type { IParcel } from "@/types"
import Loading from "@/utils/Loading"
import NotFount from "@/utils/NotFount"
import { format } from "date-fns"
import { Clock, MapPin, Package, Phone, User } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"


export default function MyParcel() {
    const [cancelParcel, { isLoading: cancelLoading }] = useCancelParcelMutation();

    const [page, setPage] = useState<number>(1)
    const limit = 10

    const { data, isLoading } = useMyParcelQuery({
        page,
        limit
    }, {
        pollingInterval: 50000,
        refetchOnFocus: true,
        refetchOnReconnect: true,
        refetchOnMountOrArgChange: true
    })
    const parcels = data?.data || []
    // console.log(parcels);
    const meta = data?.meta
    // console.log(parcels);

    //  updated current status function
    const handleSubmit = async (id: string) => {
        try {
            const res = await cancelParcel({ id }).unwrap();
            console.log(res);

            if (res.success) {
                toast.success(res.message)
            }


        } catch (error: any) {
            console.log(error);
            toast.error(error.data.message)
        }
    }



    if (isLoading || cancelLoading) return <Loading />
    return (
        <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-4">
                <h2 className="text-xl sm:text-2xl font-bold">📦 All Parcels</h2>

            </div>

            {parcels.length === 0 ? (
                <NotFount data="parcels" href="/sender/create-parcel" message="create parcel" />
            ) : (
                <div className="rounded-md border overflow-x-auto">
                    <Table className="min-w-[600px]">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tracking ID</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Cancel</TableHead>
                                <TableHead>Details</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {parcels.map((parcel: IParcel) => (
                                <TableRow key={parcel._id}>

                                    <TableCell className="font-medium text-sm sm:text-base">{parcel.tracking_id}

                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={"outline"}
                                            className={`text-xs sm:text-sm ${parcel.currentStatus === "REQUESTED"
                                                ? "text-green-600 border-green-600"
                                                : parcel.currentStatus === "CANCELLED"
                                                    ? "text-red-600 border-red-600"
                                                    : "text-blue-600 border-blue-600"
                                                }`}
                                        >
                                            {parcel.currentStatus}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            onClick={() => handleSubmit(parcel._id || (parcel as any).id)}
                                            disabled={parcel.currentStatus === "DELIVERED" || parcel.currentStatus === "CANCELLED" || parcel.currentStatus === "DISPATCHED"}
                                            variant="outline"
                                            size="sm"
                                            className={
                                                parcel.currentStatus === "DELIVERED"
                                                    ? "text-green-600 border-green-600"
                                                    : parcel.currentStatus === "CANCELLED"
                                                        ? "text-red-600 border-red-600"
                                                        : "text-blue-600 border-blue-600"

                                            }
                                        >
                                            {parcel.currentStatus === "REQUESTED" && "Cancel Now"}
                                            {parcel.currentStatus === "APPROVED" && "Cancel Now"}
                                            {parcel.currentStatus === "DISPATCHED" && "not cancel"}
                                            {parcel.currentStatus === "CANCELLED" && "Already Canceled"}
                                            {parcel.currentStatus === "DELIVERED" && "Already Delivered"}
                                        </Button>
                                    </TableCell>
                                    <TableCell>
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" size="sm">
                                                    Details
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-2xl w-full p-0 overflow-hidden border-white/10 bg-card/95 backdrop-blur-2xl shadow-2xl rounded-3xl">
                                                <div className="absolute top-0 left-0 w-full h-1.5 bg-linear-to-r from-rose-500 to-rose-600" />

                                                <DialogHeader className="px-8 pt-8 pb-6 border-b border-white/5 bg-muted/20">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                                                            <Package className="w-5 h-5" />
                                                        </div>
                                                        <DialogTitle className="text-2xl font-bold tracking-tight">Parcel Details</DialogTitle>
                                                    </div>
                                                    <DialogDescription className="text-sm font-mono bg-muted px-3 py-1 rounded-md w-fit border border-white/5">
                                                        ID: {parcel.tracking_id}
                                                    </DialogDescription>
                                                </DialogHeader>

                                                <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                                    {/* Contact Info Grid */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                        {/* Sender Section */}
                                                        <div className="space-y-4">
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-rose-500 flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                                                Sender Information
                                                            </h4>
                                                            <div className="space-y-3 p-4 rounded-2xl bg-muted/30 border border-white/5">
                                                                <div className="flex items-start gap-3">
                                                                    <User className="w-4 h-4 mt-1 text-muted-foreground" />
                                                                    <div>
                                                                        <p className="font-semibold">{parcel.sender.name}</p>
                                                                        <p className="text-xs text-muted-foreground">{parcel.sender.email}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-start gap-3">
                                                                    <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                                                                    <p className="text-sm">{parcel.sender.address}</p>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                                                    <p className="text-sm font-medium">{parcel.senderPhone}</p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Receiver Section */}
                                                        <div className="space-y-4">
                                                            <h4 className="text-sm font-bold uppercase tracking-wider text-blue-500 flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                                Receiver Information
                                                            </h4>
                                                            <div className="space-y-3 p-4 rounded-2xl bg-muted/30 border border-white/5">
                                                                <div className="flex items-start gap-3">
                                                                    <User className="w-4 h-4 mt-1 text-muted-foreground" />
                                                                    <div>
                                                                        <p className="font-semibold">{parcel.receiver.name}</p>
                                                                        <p className="text-xs text-muted-foreground">{parcel.receiver.email}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="flex items-start gap-3">
                                                                    <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                                                                    <p className="text-sm">{parcel.receiver.address}</p>
                                                                </div>
                                                                <div className="flex items-center gap-3">
                                                                    <Phone className="w-4 h-4 text-muted-foreground" />
                                                                    <p className="text-sm font-medium">{parcel.receiverPhone}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Parcel Specifications */}
                                                    <div className="space-y-4">
                                                        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Parcel Specifications</h4>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            <div className="p-4 rounded-2xl bg-muted/30 border border-white/5 text-center">
                                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Type</p>
                                                                <p className="text-sm font-semibold">{parcel.type}</p>
                                                            </div>
                                                            <div className="p-4 rounded-2xl bg-muted/30 border border-white/5 text-center">
                                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Weight</p>
                                                                <p className="text-sm font-semibold">{parcel.weight} kg</p>
                                                            </div>
                                                            <div className="p-4 rounded-2xl bg-muted/30 border border-white/5 text-center">
                                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Delivery Fee</p>
                                                                <p className="text-sm font-bold text-rose-500">${parcel.fee}</p>
                                                            </div>
                                                            <div className="p-4 rounded-2xl bg-muted/30 border border-white/5 text-center">
                                                                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">Current Status</p>
                                                                <Badge variant="outline" className="text-[10px] font-bold h-5 uppercase border-rose-500/50 text-rose-500">
                                                                    {parcel.currentStatus}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Status Timeline */}
                                                    <div className="space-y-6">
                                                        <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                                            <Clock className="w-4 h-4" />
                                                            Tracking History
                                                        </h4>
                                                        <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-muted">
                                                            {parcel.statusLogs?.map((log: any, idx: number) => (
                                                                <div key={idx} className="relative">
                                                                    <div className={cn(
                                                                        "absolute -left-[31px] top-1 w-5 h-5 rounded-full border-4 border-card z-10",
                                                                        idx === 0 ? "bg-rose-500 shadow-[0_0_0_4px_rgba(244,63,94,0.1)]" : "bg-muted-foreground/30"
                                                                    )} />
                                                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                                                                        <span className={cn("text-sm font-bold", idx === 0 ? "text-rose-500" : "text-foreground")}>
                                                                            {log.status}
                                                                        </span>
                                                                        <span className="text-[10px] text-muted-foreground font-medium">
                                                                            {format(new Date(log.timestamp), "MMM d, yyyy • h:mm a")}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-xs text-muted-foreground mt-1">
                                                                        Updated by <span className="font-semibold text-foreground/70 uppercase text-[10px]">{log.updatedBy}</span>
                                                                        {log.note && <span className="italic"> — {log.note}</span>}
                                                                    </p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="px-8 py-4 bg-muted/20 border-t border-white/5 flex justify-between items-center">
                                                    <span className="text-[10px] text-muted-foreground uppercase font-bold">Registration Date</span>
                                                    <span className="text-[10px] font-mono text-muted-foreground">
                                                        {format(new Date(parcel.createdAt), "PPP p")}
                                                    </span>
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {parcels?.length !== 0 && (
                <div className="mt-4 flex justify-center">
                    <Pagination>
                        <PaginationContent className="flex items-center gap-2">
                            <PaginationItem>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => p - 1)}
                                >
                                    <PaginationPrevious />
                                </Button>
                            </PaginationItem>
                            <PaginationItem>
                                <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm">
                                    Page {meta?.page} of {meta?.totalPage}
                                </span>
                            </PaginationItem>
                            <PaginationItem>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page >= meta?.totalPage}
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    <PaginationNext />
                                </Button>
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}
        </div>
    )
}
